import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { extractChecklistProgress } from '../domain/markdown'
import { workspaceReducer } from '../domain/reducer'
import { INITIAL_WORKSPACE_STATE } from '../domain/seed'
import { loadPersistedWorkspace, savePersistedWorkspace } from '../domain/storage'
import type {
  ActiveSurface,
  ChecklistProgress,
  DisplayLayout,
  Issue,
  MarkdownDoc,
  Priority,
  Project,
  Section,
  WorkspaceState,
} from '../domain/types'

// Generic Context Interface following vercel-composition-patterns (state-context-interface)
export interface DerivedTrackerIndex {
  readonly projectById: ReadonlyMap<string, Project>
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly issuesBySection: ReadonlyMap<string, readonly Issue[]>
  readonly openCountByProject: ReadonlyMap<string, number>
  readonly checklistByIssueId: ReadonlyMap<string, ChecklistProgress>
  readonly inboxOpenCount: number
  readonly selectedIssue: Issue | null
}

export interface TrackerStateSlice {
  readonly workspace: WorkspaceState
  readonly activeSurface: ActiveSurface
  readonly selectedIssueId: string | null
  readonly quickCaptureOpen: boolean
  readonly searchOpen: boolean
  readonly helpOpen: boolean
  readonly sidebarCollapsed: boolean
  readonly derived: DerivedTrackerIndex
}

export interface TrackerActions {
  readonly navigateSurface: (surface: ActiveSurface) => void
  readonly selectIssue: (issueId: string | null) => void
  readonly openQuickCapture: () => void
  readonly closeQuickCapture: () => void
  readonly openSearch: () => void
  readonly closeSearch: () => void
  readonly openHelp: () => void
  readonly closeHelp: () => void
  readonly toggleSidebar: () => void
  readonly addIssue: (payload: {
    readonly projectId: string
    readonly sectionId?: string
    readonly title: string
    readonly markdown?: string
    readonly priority?: Priority
    readonly labels?: readonly string[]
    readonly dueText?: string | null
  }) => void
  readonly updateIssue: (
    issueId: string,
    patch: Partial<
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
  ) => void
  readonly toggleIssueComplete: (issueId: string) => void
  readonly deleteIssue: (issueId: string) => void
  readonly toggleIssueChecklistLine: (issueId: string, lineIndex: number) => void
  readonly appendIssueChecklistItem: (issueId: string, text: string) => void
  readonly moveIssue: (payload: {
    readonly issueId: string
    readonly targetProjectId: string
    readonly targetSectionId: string
    readonly targetOrder?: number
  }) => void
  readonly addSection: (projectId: string, name: string, subtitle?: string) => void
  readonly updateSection: (
    sectionId: string,
    patch: Partial<Pick<Section, 'name' | 'subtitle' | 'collapsed'>>
  ) => void
  readonly deleteSection: (sectionId: string) => void
  readonly addProject: (name: string, color: string, description?: string) => void
  readonly updateProject: (
    projectId: string,
    patch: Partial<Pick<Project, 'name' | 'color' | 'description' | 'favorite'>>
  ) => void
  readonly addDoc: (payload: {
    readonly title: string
    readonly fileName?: string
    readonly content?: string
    readonly linkedProjectId?: string | null
  }) => string
  readonly updateDoc: (
    docId: string,
    patch: Partial<Pick<MarkdownDoc, 'title' | 'fileName' | 'content' | 'linkedProjectId'>>
  ) => void
  readonly deleteDoc: (docId: string) => void
  readonly addLabelToCatalog: (label: string) => void
  readonly setDisplayLayout: (layout: DisplayLayout) => void
  readonly toggleShowCompleted: () => void
  readonly toggleShowIssueIds: () => void
  readonly resetDemoData: () => void
}

export interface TrackerMeta {
  readonly quickCaptureInputRef: React.RefObject<HTMLInputElement | null>
}

export interface TrackerContextValue {
  readonly state: TrackerStateSlice
  readonly actions: TrackerActions
  readonly meta: TrackerMeta
}

const TrackerContext = createContext<TrackerContextValue | null>(null)

export function useTracker(): TrackerContextValue {
  const ctx = use(TrackerContext)
  if (!ctx) {
    throw new Error('useTracker must be used within TrackerProvider')
  }
  return ctx
}

function initWorkspaceState(): WorkspaceState {
  const persisted = loadPersistedWorkspace<WorkspaceState>()
  if (persisted && Array.isArray(persisted.projects) && Array.isArray(persisted.issues)) {
    return persisted
  }
  return INITIAL_WORKSPACE_STATE
}

export function TrackerProvider({ children }: { readonly children: ReactNode }) {
  // Lazy state initialization per vercel-react-best-practices (rerender-lazy-state-init)
  const [workspace, dispatch] = useReducer(workspaceReducer, undefined, initWorkspaceState)

  const [activeSurface, setActiveSurface] = useState<ActiveSurface>(() => ({
    kind: 'project',
    projectId: 'proj-issuetracker',
  }))
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)
  const [quickCaptureOpen, setQuickCaptureOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const quickCaptureInputRef = useRef<HTMLInputElement | null>(null)

  // Persist workspace to cached versioned localStorage
  useEffect(() => {
    savePersistedWorkspace(workspace)
  }, [workspace])

  // Build O(1) lookup Maps in single passes per vercel-react-best-practices (js-index-maps & js-combine-iterations)
  const derived = useMemo<DerivedTrackerIndex>(() => {
    const projectById = new Map<string, Project>()
    for (let i = 0; i < workspace.projects.length; i++) {
      const p = workspace.projects[i]
      projectById.set(p.id, p)
    }

    const sectionsTemp = new Map<string, Section[]>()
    for (let i = 0; i < workspace.sections.length; i++) {
      const s = workspace.sections[i]
      const list = sectionsTemp.get(s.projectId)
      if (list) {
        list.push(s)
      } else {
        sectionsTemp.set(s.projectId, [s])
      }
    }
    const sectionsByProject = new Map<string, readonly Section[]>()
    for (const [pid, list] of sectionsTemp) {
      sectionsByProject.set(
        pid,
        list.toSorted((a, b) => a.order - b.order)
      )
    }

    const issuesTemp = new Map<string, Issue[]>()
    const openCountByProject = new Map<string, number>()
    const checklistByIssueId = new Map<string, ChecklistProgress>()
    let inboxOpenCount = 0
    let selectedIssue: Issue | null = null

    for (let i = 0; i < workspace.issues.length; i++) {
      const issue = workspace.issues[i]
      if (issue.id === selectedIssueId) {
        selectedIssue = issue
      }

      if (issue.markdown) {
        const progress = extractChecklistProgress(issue.markdown)
        if (progress.total > 0) {
          checklistByIssueId.set(issue.id, progress)
        }
      }

      if (!issue.completed) {
        if (issue.projectId === 'inbox') {
          inboxOpenCount += 1
        } else {
          openCountByProject.set(
            issue.projectId,
            (openCountByProject.get(issue.projectId) ?? 0) + 1
          )
        }
      }

      if (!workspace.showCompleted && issue.completed) {
        continue
      }

      const secList = issuesTemp.get(issue.sectionId)
      if (secList) {
        secList.push(issue)
      } else {
        issuesTemp.set(issue.sectionId, [issue])
      }
    }

    const issuesBySection = new Map<string, readonly Issue[]>()
    for (const [sid, list] of issuesTemp) {
      issuesBySection.set(
        sid,
        list.toSorted((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1
          return a.order - b.order
        })
      )
    }

    return {
      projectById,
      sectionsByProject,
      issuesBySection,
      openCountByProject,
      checklistByIssueId,
      inboxOpenCount,
      selectedIssue,
    }
  }, [
    workspace.projects,
    workspace.sections,
    workspace.issues,
    workspace.showCompleted,
    selectedIssueId,
  ])

  const navigateSurface = useCallback((surface: ActiveSurface) => {
    setActiveSurface(surface)
  }, [])

  const selectIssue = useCallback((issueId: string | null) => {
    setSelectedIssueId(issueId)
  }, [])

  const openQuickCapture = useCallback(() => setQuickCaptureOpen(true), [])
  const closeQuickCapture = useCallback(() => setQuickCaptureOpen(false), [])
  const openSearch = useCallback(() => setSearchOpen(true), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const openHelp = useCallback(() => setHelpOpen(true), [])
  const closeHelp = useCallback(() => setHelpOpen(false), [])
  const toggleSidebar = useCallback(() => setSidebarCollapsed((prev) => !prev), [])

  const addIssue: TrackerActions['addIssue'] = useCallback((payload) => {
    dispatch({ type: 'ADD_ISSUE', payload })
  }, [])

  const updateIssue: TrackerActions['updateIssue'] = useCallback((issueId, patch) => {
    dispatch({ type: 'UPDATE_ISSUE', payload: { issueId, patch } })
  }, [])

  const toggleIssueComplete = useCallback((issueId: string) => {
    dispatch({ type: 'TOGGLE_ISSUE_COMPLETE', issueId })
  }, [])

  const deleteIssue = useCallback((issueId: string) => {
    dispatch({ type: 'DELETE_ISSUE', issueId })
    setSelectedIssueId((curr) => (curr === issueId ? null : curr))
  }, [])

  const toggleIssueChecklistLine = useCallback((issueId: string, lineIndex: number) => {
    dispatch({ type: 'TOGGLE_ISSUE_CHECKLIST_LINE', issueId, lineIndex })
  }, [])

  const appendIssueChecklistItem = useCallback((issueId: string, text: string) => {
    dispatch({ type: 'APPEND_ISSUE_CHECKLIST_ITEM', issueId, text })
  }, [])

  const moveIssue: TrackerActions['moveIssue'] = useCallback((payload) => {
    dispatch({ type: 'MOVE_ISSUE', payload })
  }, [])

  const addSection = useCallback((projectId: string, name: string, subtitle?: string) => {
    dispatch({ type: 'ADD_SECTION', payload: { projectId, name, subtitle } })
  }, [])

  const updateSection: TrackerActions['updateSection'] = useCallback((sectionId, patch) => {
    dispatch({ type: 'UPDATE_SECTION', payload: { sectionId, patch } })
  }, [])

  const deleteSection = useCallback((sectionId: string) => {
    dispatch({ type: 'DELETE_SECTION', sectionId })
  }, [])

  const addProject = useCallback((name: string, color: string, description?: string) => {
    dispatch({ type: 'ADD_PROJECT', payload: { name, color, description } })
  }, [])

  const updateProject: TrackerActions['updateProject'] = useCallback((projectId, patch) => {
    dispatch({ type: 'UPDATE_PROJECT', payload: { projectId, patch } })
  }, [])

  const addDoc: TrackerActions['addDoc'] = useCallback((payload) => {
    const id = `doc-${Date.now().toString(36)}`
    dispatch({ type: 'ADD_DOC', payload: { ...payload, id } })
    setActiveSurface({ kind: 'markdown-studio', docId: id })
    return id
  }, [])

  const updateDoc: TrackerActions['updateDoc'] = useCallback((docId, patch) => {
    dispatch({ type: 'UPDATE_DOC', payload: { docId, patch } })
  }, [])

  const deleteDoc = useCallback((docId: string) => {
    dispatch({ type: 'DELETE_DOC', docId })
  }, [])

  const addLabelToCatalog = useCallback((label: string) => {
    dispatch({ type: 'ADD_LABEL_TO_CATALOG', label })
  }, [])

  const setDisplayLayout = useCallback((layout: DisplayLayout) => {
    dispatch({ type: 'SET_DISPLAY_LAYOUT', layout })
  }, [])

  const toggleShowCompleted = useCallback(() => {
    dispatch({ type: 'TOGGLE_SHOW_COMPLETED' })
  }, [])

  const toggleShowIssueIds = useCallback(() => {
    dispatch({ type: 'TOGGLE_SHOW_ISSUE_IDS' })
  }, [])

  const resetDemoData = useCallback(() => {
    dispatch({ type: 'RESET_DEMO_DATA', seed: INITIAL_WORKSPACE_STATE })
  }, [])

  // Deduplicated global shortcut listener with latest ref (advanced-use-latest / client-event-listeners)
  const overlayRef = useRef({ quickCaptureOpen, searchOpen, helpOpen, selectedIssueId, docs: workspace.docs })
  overlayRef.current = { quickCaptureOpen, searchOpen, helpOpen, selectedIssueId, docs: workspace.docs }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isEditable =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('.cm-editor') !== null)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
        return
      }

      if (event.key === 'Escape') {
        if (overlayRef.current.quickCaptureOpen) {
          setQuickCaptureOpen(false)
          return
        }
        if (overlayRef.current.searchOpen) {
          setSearchOpen(false)
          return
        }
        if (overlayRef.current.helpOpen) {
          setHelpOpen(false)
          return
        }
        if (overlayRef.current.selectedIssueId) {
          setSelectedIssueId(null)
        }
        return
      }

      if (isEditable || event.metaKey || event.ctrlKey || event.altKey) return

      const key = event.key.toLowerCase()
      if (key === 'q') {
        event.preventDefault()
        setQuickCaptureOpen(true)
      } else if (key === '/') {
        event.preventDefault()
        setSearchOpen(true)
      } else if (key === 'm') {
        event.preventDefault()
        const firstDocId = overlayRef.current.docs[0]?.id ?? null
        setActiveSurface({ kind: 'markdown-studio', docId: firstDocId })
      } else if (key === 'i') {
        event.preventDefault()
        setActiveSurface({ kind: 'inbox' })
      } else if (key === '?') {
        event.preventDefault()
        setHelpOpen(true)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const actions = useMemo<TrackerActions>(
    () => ({
      navigateSurface,
      selectIssue,
      openQuickCapture,
      closeQuickCapture,
      openSearch,
      closeSearch,
      openHelp,
      closeHelp,
      toggleSidebar,
      addIssue,
      updateIssue,
      toggleIssueComplete,
      deleteIssue,
      toggleIssueChecklistLine,
      appendIssueChecklistItem,
      moveIssue,
      addSection,
      updateSection,
      deleteSection,
      addProject,
      updateProject,
      addDoc,
      updateDoc,
      deleteDoc,
      addLabelToCatalog,
      setDisplayLayout,
      toggleShowCompleted,
      toggleShowIssueIds,
      resetDemoData,
    }),
    [
      navigateSurface,
      selectIssue,
      openQuickCapture,
      closeQuickCapture,
      openSearch,
      closeSearch,
      openHelp,
      closeHelp,
      toggleSidebar,
      addIssue,
      updateIssue,
      toggleIssueComplete,
      deleteIssue,
      toggleIssueChecklistLine,
      appendIssueChecklistItem,
      moveIssue,
      addSection,
      updateSection,
      deleteSection,
      addProject,
      updateProject,
      addDoc,
      updateDoc,
      deleteDoc,
      addLabelToCatalog,
      setDisplayLayout,
      toggleShowCompleted,
      toggleShowIssueIds,
      resetDemoData,
    ]
  )

  const meta = useMemo<TrackerMeta>(() => ({ quickCaptureInputRef }), [])

  const contextValue = useMemo<TrackerContextValue>(
    () => ({
      state: {
        workspace,
        activeSurface,
        selectedIssueId,
        quickCaptureOpen,
        searchOpen,
        helpOpen,
        sidebarCollapsed,
        derived,
      },
      actions,
      meta,
    }),
    [
      workspace,
      activeSurface,
      selectedIssueId,
      quickCaptureOpen,
      searchOpen,
      helpOpen,
      sidebarCollapsed,
      derived,
      actions,
      meta,
    ]
  )

  return <TrackerContext value={contextValue}>{children}</TrackerContext>
}
