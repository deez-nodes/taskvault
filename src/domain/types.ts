export type Priority = 1 | 2 | 3 | 4

export type ActiveSurface =
  | { readonly kind: 'project'; readonly projectId: string }
  | { readonly kind: 'inbox' }
  | { readonly kind: 'filters'; readonly labelFilter: string | null; readonly priorityFilter: Priority | null }
  | { readonly kind: 'markdown-studio'; readonly docId: string | null }

export type DisplayLayout = 'board' | 'list'

export type MarkdownEditorMode = 'write' | 'split' | 'preview'

export interface Project {
  readonly id: string
  readonly key: string
  readonly name: string
  readonly color: string
  readonly description: string
  readonly favorite: boolean
  readonly order: number
}

export interface Section {
  readonly id: string
  readonly projectId: string
  readonly name: string
  readonly subtitle: string
  readonly collapsed: boolean
  readonly order: number
}

export interface Issue {
  readonly id: string
  readonly identifier: string
  readonly projectId: string // 'inbox' for Inbox items, or Project.id
  readonly sectionId: string // Section.id (Inbox also has default sections)
  readonly title: string
  readonly titleUrl?: string
  readonly markdown: string
  readonly priority: Priority
  readonly labels: readonly string[]
  readonly dueText: string | null
  readonly completed: boolean
  readonly order: number
  readonly createdAt: string
  readonly updatedAt: string
}

export interface MarkdownDoc {
  readonly id: string
  readonly title: string
  readonly fileName: string
  readonly content: string
  readonly linkedProjectId: string | null
  readonly updatedAt: string
}

export interface WorkspaceState {
  readonly workspaceName: string
  readonly projects: readonly Project[]
  readonly sections: readonly Section[]
  readonly issues: readonly Issue[]
  readonly docs: readonly MarkdownDoc[]
  readonly labelsCatalog: readonly string[]
  readonly nextIssueNumber: number
  readonly showCompleted: boolean
  readonly showIssueIds: boolean
  readonly displayLayout: DisplayLayout
}

export interface ChecklistProgress {
  readonly completed: number
  readonly total: number
  readonly items: readonly {
    readonly lineIndex: number
    readonly text: string
    readonly checked: boolean
  }[]
}
