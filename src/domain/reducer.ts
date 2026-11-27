import { appendChecklistItem, toggleChecklistLine } from './markdown'
import type { DisplayLayout, Issue, MarkdownDoc, Priority, Project, Section, WorkspaceState } from './types'

export type WorkspaceAction =
  | {
      readonly type: 'ADD_ISSUE'
      readonly payload: {
        readonly id?: string
        readonly projectId: string
        readonly sectionId?: string
        readonly title: string
        readonly markdown?: string
        readonly priority?: Priority
        readonly labels?: readonly string[]
        readonly dueText?: string | null
      }
    }
  | {
      readonly type: 'UPDATE_ISSUE'
      readonly payload: {
        readonly issueId: string
        readonly patch: Partial<
          Pick<
            Issue,
            | 'title'
            | 'titleUrl'
            | 'markdown'
            | 'priority'
            | 'labels'
            | 'dueText'
            | 'projectId'
            | 'sectionId'
            | 'completed'
          >
        >
      }
    }
  | { readonly type: 'TOGGLE_ISSUE_COMPLETE'; readonly issueId: string }
  | { readonly type: 'DELETE_ISSUE'; readonly issueId: string }
  | { readonly type: 'TOGGLE_ISSUE_CHECKLIST_LINE'; readonly issueId: string; readonly lineIndex: number }
  | { readonly type: 'APPEND_ISSUE_CHECKLIST_ITEM'; readonly issueId: string; readonly text: string }
  | {
      readonly type: 'MOVE_ISSUE'
      readonly payload: {
        readonly issueId: string
        readonly targetProjectId: string
        readonly targetSectionId: string
        readonly targetOrder?: number
      }
    }
  | {
      readonly type: 'ADD_SECTION'
      readonly payload: { readonly projectId: string; readonly name: string; readonly subtitle?: string }
    }
  | {
      readonly type: 'UPDATE_SECTION'
      readonly payload: {
        readonly sectionId: string
        readonly patch: Partial<Pick<Section, 'name' | 'subtitle' | 'collapsed'>>
      }
    }
  | { readonly type: 'DELETE_SECTION'; readonly sectionId: string }
  | {
      readonly type: 'ADD_PROJECT'
      readonly payload: { readonly name: string; readonly color: string; readonly description?: string }
    }
  | {
      readonly type: 'UPDATE_PROJECT'
      readonly payload: {
        readonly projectId: string
        readonly patch: Partial<Pick<Project, 'name' | 'color' | 'description' | 'favorite'>>
      }
    }
  | {
      readonly type: 'ADD_DOC'
      readonly payload: {
        readonly id?: string
        readonly title: string
        readonly fileName?: string
        readonly content?: string
        readonly linkedProjectId?: string | null
      }
    }
  | {
      readonly type: 'UPDATE_DOC'
      readonly payload: {
        readonly docId: string
        readonly patch: Partial<Pick<MarkdownDoc, 'title' | 'fileName' | 'content' | 'linkedProjectId'>>
      }
    }
  | { readonly type: 'DELETE_DOC'; readonly docId: string }
  | { readonly type: 'ADD_LABEL_TO_CATALOG'; readonly label: string }
  | { readonly type: 'SET_DISPLAY_LAYOUT'; readonly layout: DisplayLayout }
  | { readonly type: 'TOGGLE_SHOW_COMPLETED' }
  | { readonly type: 'TOGGLE_SHOW_ISSUE_IDS' }
  | { readonly type: 'RESET_DEMO_DATA'; readonly seed: WorkspaceState }

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function deriveProjectKey(name: string): string {
  const words = name
    .trim()
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  return (name.replace(/[^a-zA-Z]/g, '').slice(0, 2) || 'PR').toUpperCase()
}

function ensureSectionForProject(state: WorkspaceState, projectId: string, preferredSectionId?: string): string {
  if (preferredSectionId) {
    const found = state.sections.find((s) => s.id === preferredSectionId && s.projectId === projectId)
    if (found) return found.id
  }
  const firstInProject = state.sections
    .filter((s) => s.projectId === projectId)
    .toSorted((a, b) => a.order - b.order)[0]
  return firstInProject ? firstInProject.id : 'sec-inbox-triage'
}

export function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  const now = new Date().toISOString()

  switch (action.type) {
    case 'ADD_ISSUE': {
      const {
        id,
        projectId,
        sectionId: rawSectionId,
        title,
        markdown = '',
        priority = 4,
        labels = [],
        dueText = null,
      } = action.payload
      const trimmedTitle = title.trim()
      if (!trimmedTitle) return state

      const resolvedSectionId = ensureSectionForProject(state, projectId, rawSectionId)
      const project = state.projects.find((p) => p.id === projectId)
      const prefix = projectId === 'inbox' ? 'IN' : project?.key ?? 'IT'
      const identifier = `${prefix}-${state.nextIssueNumber}`

      let maxOrder = -1
      for (let i = 0; i < state.issues.length; i++) {
        const item = state.issues[i]
        if (item.sectionId === resolvedSectionId && item.order > maxOrder) {
          maxOrder = item.order
        }
      }

      const newIssue: Issue = {
        id: id ?? makeId('iss'),
        identifier,
        projectId,
        sectionId: resolvedSectionId,
        title: trimmedTitle,
        markdown,
        priority,
        labels,
        dueText,
        completed: false,
        order: maxOrder + 1,
        createdAt: now,
        updatedAt: now,
      }

      const mergedCatalog = new Set(state.labelsCatalog)
      for (const label of labels) {
        if (label.trim()) mergedCatalog.add(label.trim().toLowerCase())
      }

      return {
        ...state,
        issues: [...state.issues, newIssue],
        labelsCatalog: Array.from(mergedCatalog),
        nextIssueNumber: state.nextIssueNumber + 1,
      }
    }

    case 'UPDATE_ISSUE': {
      const { issueId, patch } = action.payload
      let changed = false
      const mergedCatalog = new Set(state.labelsCatalog)

      if (patch.labels) {
        for (const l of patch.labels) {
          if (l.trim()) mergedCatalog.add(l.trim().toLowerCase())
        }
      }

      const nextIssues = state.issues.map((issue) => {
        if (issue.id !== issueId) return issue
        changed = true
        const nextProjectId = patch.projectId ?? issue.projectId
        const nextSectionId =
          patch.sectionId ??
          (patch.projectId && patch.projectId !== issue.projectId
            ? ensureSectionForProject(state, nextProjectId)
            : issue.sectionId)

        return {
          ...issue,
          ...patch,
          projectId: nextProjectId,
          sectionId: nextSectionId,
          updatedAt: now,
        }
      })

      if (!changed) return state
      return {
        ...state,
        issues: nextIssues,
        labelsCatalog: Array.from(mergedCatalog),
      }
    }

    case 'TOGGLE_ISSUE_COMPLETE': {
      return {
        ...state,
        issues: state.issues.map((issue) =>
          issue.id === action.issueId
            ? { ...issue, completed: !issue.completed, updatedAt: now }
            : issue
        ),
      }
    }

    case 'DELETE_ISSUE': {
      return {
        ...state,
        issues: state.issues.filter((issue) => issue.id !== action.issueId),
      }
    }

    case 'TOGGLE_ISSUE_CHECKLIST_LINE': {
      return {
        ...state,
        issues: state.issues.map((issue) =>
          issue.id === action.issueId
            ? {
                ...issue,
                markdown: toggleChecklistLine(issue.markdown, action.lineIndex),
                updatedAt: now,
              }
            : issue
        ),
      }
    }

    case 'APPEND_ISSUE_CHECKLIST_ITEM': {
      return {
        ...state,
        issues: state.issues.map((issue) =>
          issue.id === action.issueId
            ? {
                ...issue,
                markdown: appendChecklistItem(issue.markdown, action.text),
                updatedAt: now,
              }
            : issue
        ),
      }
    }

    case 'MOVE_ISSUE': {
      const { issueId, targetProjectId, targetSectionId, targetOrder } = action.payload
      const moving = state.issues.find((i) => i.id === issueId)
      if (!moving) return state

      const siblingsInTarget = state.issues
        .filter((i) => i.sectionId === targetSectionId && i.id !== issueId)
        .toSorted((a, b) => a.order - b.order)

      const insertIndex =
        targetOrder === undefined
          ? siblingsInTarget.length
          : Math.max(0, Math.min(siblingsInTarget.length, targetOrder))

      const updatedMoving: Issue = {
        ...moving,
        projectId: targetProjectId,
        sectionId: targetSectionId,
        updatedAt: now,
      }

      const reorderedTarget = [
        ...siblingsInTarget.slice(0, insertIndex),
        updatedMoving,
        ...siblingsInTarget.slice(insertIndex),
      ]

      const orderById = new Map<string, number>()
      for (let idx = 0; idx < reorderedTarget.length; idx++) {
        orderById.set(reorderedTarget[idx].id, idx)
      }

      return {
        ...state,
        issues: state.issues.map((issue) => {
          if (issue.id === issueId) {
            return { ...updatedMoving, order: orderById.get(issueId) ?? 0 }
          }
          const nextOrder = orderById.get(issue.id)
          return nextOrder !== undefined ? { ...issue, order: nextOrder } : issue
        }),
      }
    }

    case 'ADD_SECTION': {
      const name = action.payload.name.trim()
      if (!name) return state
      const existing = state.sections.filter((s) => s.projectId === action.payload.projectId)
      let maxOrder = -1
      for (const s of existing) {
        if (s.order > maxOrder) maxOrder = s.order
      }

      const newSection: Section = {
        id: makeId('sec'),
        projectId: action.payload.projectId,
        name,
        subtitle: action.payload.subtitle?.trim() ?? '',
        collapsed: false,
        order: maxOrder + 1,
      }

      return {
        ...state,
        sections: [...state.sections, newSection],
      }
    }

    case 'UPDATE_SECTION': {
      return {
        ...state,
        sections: state.sections.map((section) =>
          section.id === action.payload.sectionId ? { ...section, ...action.payload.patch } : section
        ),
      }
    }

    case 'DELETE_SECTION': {
      const target = state.sections.find((s) => s.id === action.sectionId)
      if (!target) return state
      const remainingInProject = state.sections.filter(
        (s) => s.projectId === target.projectId && s.id !== target.id
      )
      // Keep at least one section per project, or move orphan tasks to first remaining section
      if (remainingInProject.length === 0) return state
      const fallbackSectionId = remainingInProject.toSorted((a, b) => a.order - b.order)[0].id

      return {
        ...state,
        sections: state.sections.filter((s) => s.id !== action.sectionId),
        issues: state.issues.map((issue) =>
          issue.sectionId === action.sectionId ? { ...issue, sectionId: fallbackSectionId } : issue
        ),
      }
    }

    case 'ADD_PROJECT': {
      const name = action.payload.name.trim()
      if (!name) return state
      const projectId = makeId('proj')
      let maxOrder = -1
      for (const p of state.projects) {
        if (p.order > maxOrder) maxOrder = p.order
      }

      const newProject: Project = {
        id: projectId,
        key: deriveProjectKey(name),
        name,
        color: action.payload.color || '#2dd4bf',
        description: action.payload.description?.trim() ?? '',
        favorite: false,
        order: maxOrder + 1,
      }

      const captureSection: Section = {
        id: makeId('sec'),
        projectId,
        name: 'Capture',
        subtitle: 'Capture Ideas. Quick Notes',
        collapsed: false,
        order: 0,
      }
      const actionableSection: Section = {
        id: makeId('sec'),
        projectId,
        name: 'Actionable',
        subtitle: '',
        collapsed: false,
        order: 1,
      }

      return {
        ...state,
        projects: [...state.projects, newProject],
        sections: [...state.sections, captureSection, actionableSection],
      }
    }

    case 'UPDATE_PROJECT': {
      return {
        ...state,
        projects: state.projects.map((project) =>
          project.id === action.payload.projectId ? { ...project, ...action.payload.patch } : project
        ),
      }
    }

    case 'ADD_DOC': {
      const title = action.payload.title.trim() || 'Untitled Note'
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      const newDoc: MarkdownDoc = {
        id: action.payload.id ?? makeId('doc'),
        title,
        fileName: action.payload.fileName ?? `${slug || 'note'}.md`,
        content: action.payload.content ?? `# ${title}\n\n`,
        linkedProjectId: action.payload.linkedProjectId ?? null,
        updatedAt: now,
      }

      return {
        ...state,
        docs: [newDoc, ...state.docs],
      }
    }

    case 'UPDATE_DOC': {
      return {
        ...state,
        docs: state.docs.map((doc) =>
          doc.id === action.payload.docId
            ? { ...doc, ...action.payload.patch, updatedAt: now }
            : doc
        ),
      }
    }

    case 'DELETE_DOC': {
      if (state.docs.length <= 1) return state
      return {
        ...state,
        docs: state.docs.filter((d) => d.id !== action.docId),
      }
    }

    case 'ADD_LABEL_TO_CATALOG': {
      const clean = action.label.trim().toLowerCase()
      if (!clean || state.labelsCatalog.includes(clean)) return state
      return {
        ...state,
        labelsCatalog: [...state.labelsCatalog, clean],
      }
    }

    case 'SET_DISPLAY_LAYOUT': {
      return { ...state, displayLayout: action.layout }
    }

    case 'TOGGLE_SHOW_COMPLETED': {
      return { ...state, showCompleted: !state.showCompleted }
    }

    case 'TOGGLE_SHOW_ISSUE_IDS': {
      return { ...state, showIssueIds: !state.showIssueIds }
    }

    case 'RESET_DEMO_DATA': {
      return action.seed
    }
  }
}
