import {
  createContext,
  memo,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { parseQuickTaskInput } from '../domain/quickParse'
import type { Priority, Project, Section } from '../domain/types'

// Compound Component Context following vercel-composition-patterns (architecture-compound-components & state-context-interface)
interface ComposerDraftState {
  readonly title: string
  readonly notes: string
  readonly priority: Priority
  readonly dueText: string
  readonly selectedLabels: readonly string[]
  readonly projectId: string
  readonly sectionId: string
}

interface ComposerDraftActions {
  readonly setTitle: (title: string) => void
  readonly setNotes: (notes: string) => void
  readonly setPriority: (priority: Priority) => void
  readonly setDueText: (dueText: string) => void
  readonly toggleLabel: (label: string) => void
  readonly setDestination: (projectId: string, sectionId: string) => void
  readonly submit: () => void
  readonly cancel: () => void
}

interface ComposerDraftMeta {
  readonly titleInputRef: React.RefObject<HTMLInputElement | null>
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
}

interface TaskComposerContextValue {
  readonly state: ComposerDraftState
  readonly actions: ComposerDraftActions
  readonly meta: ComposerDraftMeta
}

const TaskComposerContext = createContext<TaskComposerContextValue | null>(null)

function useTaskComposer(): TaskComposerContextValue {
  const ctx = use(TaskComposerContext)
  if (!ctx) {
    throw new Error('TaskComposer subcomponents must be rendered inside TaskComposer.Provider')
  }
  return ctx
}

export interface SubmitTaskPayload {
  readonly projectId: string
  readonly sectionId: string
  readonly title: string
  readonly markdown: string
  readonly priority: Priority
  readonly labels: readonly string[]
  readonly dueText: string | null
}

const TaskComposerProvider = memo(function TaskComposerProvider({
  defaultProjectId,
  defaultSectionId,
  projects,
  sectionsByProject,
  labelsCatalog,
  keepOpenOnSubmit = false,
  onSubmitTask,
  onCancel,
  externalInputRef,
  children,
}: {
  readonly defaultProjectId: string
  readonly defaultSectionId: string
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
  readonly keepOpenOnSubmit?: boolean
  readonly onSubmitTask: (payload: SubmitTaskPayload) => void
  readonly onCancel: () => void
  readonly externalInputRef?: React.RefObject<HTMLInputElement | null>
  readonly children: ReactNode
}) {
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [priority, setPriority] = useState<Priority>(4)
  const [dueText, setDueText] = useState('')
  const [selectedLabels, setSelectedLabels] = useState<readonly string[]>([])
  const [projectId, setProjectId] = useState(defaultProjectId)
  const [sectionId, setSectionId] = useState(defaultSectionId)

  const internalInputRef = useRef<HTMLInputElement | null>(null)
  const titleInputRef = externalInputRef ?? internalInputRef

  useEffect(() => {
    titleInputRef.current?.focus()
  }, [titleInputRef])

  const toggleLabel = useCallback((label: string) => {
    setSelectedLabels((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    )
  }, [])

  const setDestination = useCallback(
    (nextProjectId: string, nextSectionId: string) => {
      setProjectId(nextProjectId)
      if (nextSectionId) {
        setSectionId(nextSectionId)
      } else {
        const firstSection = sectionsByProject.get(nextProjectId)?.[0]?.id ?? ''
        setSectionId(firstSection)
      }
    },
    [sectionsByProject]
  )

  const submit = useCallback(() => {
    if (!title.trim()) return
    const parsed = parseQuickTaskInput(title)
    const mergedLabels = Array.from(new Set([...selectedLabels, ...parsed.labels]))
    const finalPriority = parsed.priority ?? priority
    const finalDue = parsed.dueText ?? (dueText.trim() || null)

    onSubmitTask({
      projectId,
      sectionId,
      title: parsed.cleanTitle,
      markdown: notes.trim(),
      priority: finalPriority,
      labels: mergedLabels,
      dueText: finalDue,
    })

    setTitle('')
    setNotes('')
    setPriority(4)
    setDueText('')
    setSelectedLabels([])

    if (keepOpenOnSubmit) {
      titleInputRef.current?.focus()
    } else {
      onCancel()
    }
  }, [
    title,
    selectedLabels,
    priority,
    dueText,
    onSubmitTask,
    projectId,
    sectionId,
    notes,
    keepOpenOnSubmit,
    titleInputRef,
    onCancel,
  ])

  const value = useMemo<TaskComposerContextValue>(
    () => ({
      state: { title, notes, priority, dueText, selectedLabels, projectId, sectionId },
      actions: {
        setTitle,
        setNotes,
        setPriority,
        setDueText,
        toggleLabel,
        setDestination,
        submit,
        cancel: onCancel,
      },
      meta: { titleInputRef, projects, sectionsByProject, labelsCatalog },
    }),
    [
      title,
      notes,
      priority,
      dueText,
      selectedLabels,
      projectId,
      sectionId,
      toggleLabel,
      setDestination,
      submit,
      onCancel,
      titleInputRef,
      projects,
      sectionsByProject,
      labelsCatalog,
    ]
  )

  return <TaskComposerContext value={value}>{children}</TaskComposerContext>
})

const TaskComposerFrame = memo(function TaskComposerFrame({
  className = '',
  children,
}: {
  readonly className?: string
  readonly children: ReactNode
}) {
  const { actions } = useTaskComposer()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    actions.submit()
  }

  return (
    <form className={`task-composer ${className}`.trim()} onSubmit={handleSubmit}>
      {children}
    </form>
  )
})

const TaskComposerTitleInput = memo(function TaskComposerTitleInput({
  placeholder = 'Task name — try p1, #urgent, @tomorrow',
}: {
  readonly placeholder?: string
}) {
  const { state, actions, meta } = useTaskComposer()

  return (
    <input
      ref={meta.titleInputRef}
      type="text"
      className="task-composer__title"
      value={state.title}
      placeholder={placeholder}
      aria-label="Task title"
      onChange={(e) => actions.setTitle(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          actions.cancel()
        }
      }}
    />
  )
})

const TaskComposerNotesInput = memo(function TaskComposerNotesInput({
  placeholder = 'Description or Markdown checklist (- [ ] step)...',
  rows = 2,
}: {
  readonly placeholder?: string
  readonly rows?: number
}) {
  const { state, actions } = useTaskComposer()
  return (
    <textarea
      className="task-composer__notes"
      rows={rows}
      value={state.notes}
      placeholder={placeholder}
      aria-label="Markdown description"
      onChange={(e) => actions.setNotes(e.target.value)}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault()
          actions.submit()
        } else if (e.key === 'Escape') {
          e.stopPropagation()
          actions.cancel()
        }
      }}
    />
  )
})

const TaskComposerTokenPreview = memo(function TaskComposerTokenPreview() {
  const { state } = useTaskComposer()
  const parsed = useMemo(() => parseQuickTaskInput(state.title), [state.title])
  const hasTokens =
    parsed.priority !== null || parsed.labels.length > 0 || parsed.dueText !== null

  if (!hasTokens) return null

  return (
    <div className="task-composer__detected" aria-live="polite">
      <span className="task-composer__detected-label">Detected:</span>
      {parsed.priority !== null ? (
        <span className={`pill-badge pill-badge--p${parsed.priority}`}>P{parsed.priority}</span>
      ) : null}
      {parsed.dueText !== null ? (
        <span className="pill-badge pill-badge--due">{parsed.dueText}</span>
      ) : null}
      {parsed.labels.map((lbl) => (
        <span key={lbl} className="pill-badge">
          #{lbl}
        </span>
      ))}
    </div>
  )
})

const TaskComposerPrioritySelect = memo(function TaskComposerPrioritySelect() {
  const { state, actions } = useTaskComposer()
  return (
    <select
      className="composer-chip-select"
      aria-label="Priority"
      value={state.priority}
      onChange={(e) => actions.setPriority(Number(e.target.value) as Priority)}
    >
      <option value={1}>P1 · Urgent</option>
      <option value={2}>P2 · High</option>
      <option value={3}>P3 · Medium</option>
      <option value={4}>P4 · Normal</option>
    </select>
  )
})

const TaskComposerDueSelect = memo(function TaskComposerDueSelect() {
  const { state, actions } = useTaskComposer()
  return (
    <select
      className="composer-chip-select"
      aria-label="Due date"
      value={state.dueText}
      onChange={(e) => actions.setDueText(e.target.value)}
    >
      <option value="">Due date</option>
      <option value="Today">Today</option>
      <option value="Tomorrow">Tomorrow</option>
      <option value="Tuesday">Tuesday</option>
      <option value="Friday">Friday</option>
      <option value="Next week">Next week</option>
    </select>
  )
})

const TaskComposerLabelPills = memo(function TaskComposerLabelPills() {
  const { state, actions, meta } = useTaskComposer()
  return (
    <div className="composer-labels-strip">
      {meta.labelsCatalog.slice(0, 5).map((label) => {
        const active = state.selectedLabels.includes(label)
        return (
          <button
            key={label}
            type="button"
            className={active ? 'composer-tag-btn composer-tag-btn--active' : 'composer-tag-btn'}
            onClick={() => actions.toggleLabel(label)}
          >
            #{label}
          </button>
        )
      })}
    </div>
  )
})

const TaskComposerDestinationSelect = memo(function TaskComposerDestinationSelect() {
  const { state, actions, meta } = useTaskComposer()

  const options = useMemo(() => {
    const items: { projectId: string; sectionId: string; label: string }[] = []
    const inboxSections = meta.sectionsByProject.get('inbox') ?? []
    for (const sec of inboxSections) {
      items.push({
        projectId: 'inbox',
        sectionId: sec.id,
        label: `Inbox / ${sec.name}`,
      })
    }
    for (const proj of meta.projects) {
      const secs = meta.sectionsByProject.get(proj.id) ?? []
      for (const sec of secs) {
        items.push({
          projectId: proj.id,
          sectionId: sec.id,
          label: `# ${proj.name} / ${sec.name}`,
        })
      }
    }
    return items
  }, [meta.projects, meta.sectionsByProject])

  const compositeValue = `${state.projectId}::${state.sectionId}`

  return (
    <select
      className="composer-chip-select composer-chip-select--dest"
      aria-label="Destination project and section"
      value={compositeValue}
      onChange={(e) => {
        const [pid, sid] = e.target.value.split('::')
        actions.setDestination(pid, sid)
      }}
    >
      {options.map((opt) => (
        <option key={`${opt.projectId}::${opt.sectionId}`} value={`${opt.projectId}::${opt.sectionId}`}>
          {opt.label}
        </option>
      ))}
    </select>
  )
})

const TaskComposerFooterActions = memo(function TaskComposerFooterActions({
  submitLabel = 'Add task',
}: {
  readonly submitLabel?: string
}) {
  const { state, actions } = useTaskComposer()
  return (
    <div className="task-composer__actions">
      <button type="button" className="btn-ghost" onClick={actions.cancel}>
        Cancel
      </button>
      <button type="submit" className="btn-primary" disabled={!state.title.trim()}>
        {submitLabel}
      </button>
    </div>
  )
})

export const TaskComposer = {
  Provider: TaskComposerProvider,
  Frame: TaskComposerFrame,
  TitleInput: TaskComposerTitleInput,
  NotesInput: TaskComposerNotesInput,
  TokenPreview: TaskComposerTokenPreview,
  PrioritySelect: TaskComposerPrioritySelect,
  DueSelect: TaskComposerDueSelect,
  LabelPills: TaskComposerLabelPills,
  DestinationSelect: TaskComposerDestinationSelect,
  FooterActions: TaskComposerFooterActions,
}

// Explicit Variant 1: Inline Section Composer inside a Kanban column or List section
export const InlineSectionComposer = memo(function InlineSectionComposer({
  projectId,
  sectionId,
  projects,
  sectionsByProject,
  labelsCatalog,
  onSubmitTask,
  onCancel,
}: {
  readonly projectId: string
  readonly sectionId: string
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
  readonly onSubmitTask: (payload: SubmitTaskPayload) => void
  readonly onCancel: () => void
}) {
  return (
    <TaskComposer.Provider
      defaultProjectId={projectId}
      defaultSectionId={sectionId}
      projects={projects}
      sectionsByProject={sectionsByProject}
      labelsCatalog={labelsCatalog}
      keepOpenOnSubmit={true}
      onSubmitTask={onSubmitTask}
      onCancel={onCancel}
    >
      <TaskComposer.Frame className="task-composer--inline">
        <TaskComposer.TitleInput placeholder="Task name (p1-p4, #tag, @tuesday)" />
        <TaskComposer.NotesInput rows={2} placeholder="Description or Markdown (- [ ] subtask)" />
        <TaskComposer.TokenPreview />
        <div className="task-composer__meta-row">
          <TaskComposer.PrioritySelect />
          <TaskComposer.DueSelect />
        </div>
        <div className="task-composer__footer-bar">
          <span className="task-composer__shortcut-hint">Enter to add</span>
          <TaskComposer.FooterActions submitLabel="Add task" />
        </div>
      </TaskComposer.Frame>
    </TaskComposer.Provider>
  )
})

// Explicit Variant 2: Global Quick Capture Composer (press Q anywhere!)
export const QuickCaptureComposer = memo(function QuickCaptureComposer({
  defaultProjectId,
  defaultSectionId,
  projects,
  sectionsByProject,
  labelsCatalog,
  inputRef,
  onSubmitTask,
  onCancel,
}: {
  readonly defaultProjectId: string
  readonly defaultSectionId: string
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
  readonly inputRef?: React.RefObject<HTMLInputElement | null>
  readonly onSubmitTask: (payload: SubmitTaskPayload) => void
  readonly onCancel: () => void
}) {
  return (
    <TaskComposer.Provider
      defaultProjectId={defaultProjectId}
      defaultSectionId={defaultSectionId}
      projects={projects}
      sectionsByProject={sectionsByProject}
      labelsCatalog={labelsCatalog}
      keepOpenOnSubmit={false}
      externalInputRef={inputRef}
      onSubmitTask={onSubmitTask}
      onCancel={onCancel}
    >
      <TaskComposer.Frame className="task-composer--modal">
        <TaskComposer.TitleInput placeholder="Log an issue or quick to-do... (e.g. Fix CSS tokens #urgent p1)" />
        <TaskComposer.NotesInput
          rows={3}
          placeholder="Optional Markdown notes or - [ ] checklist items (Ctrl+Enter to save)"
        />
        <TaskComposer.TokenPreview />
        <div className="task-composer__meta-row">
          <TaskComposer.PrioritySelect />
          <TaskComposer.DueSelect />
          <TaskComposer.LabelPills />
        </div>
        <div className="task-composer__footer-bar">
          <TaskComposer.DestinationSelect />
          <TaskComposer.FooterActions submitLabel="Add task" />
        </div>
      </TaskComposer.Frame>
    </TaskComposer.Provider>
  )
})
