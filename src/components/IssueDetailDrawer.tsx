import { Suspense, lazy, memo, useEffect, useState, type FormEvent } from 'react'
import type { ChecklistProgress, Issue, Priority, Project, Section } from '../domain/types'
import {
  CHECK_TINY_ICON,
  CLOSE_ICON,
  DOWNLOAD_ICON,
  PLUS_SMALL_ICON,
  TAG_TINY_ICON,
  TRASH_ICON,
} from './icons'
import { triggerMarkdownDownload } from './MarkdownStudio'

const LazyIssueMarkdownEditor = lazy(() =>
  import('./CodeMirrorSurface').then((m) => ({ default: m.IssueMarkdownEditor }))
)

const EDITOR_FALLBACK = <div className="md-loading-skeleton">Loading Markdown editor…</div>

export interface PureIssueDetailDrawerProps {
  readonly issue: Issue | null
  readonly checklist: ChecklistProgress | undefined
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
  readonly onClose: () => void
  readonly onUpdateIssue: (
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
  readonly onToggleComplete: (issueId: string) => void
  readonly onDeleteIssue: (issueId: string) => void
  readonly onAppendChecklistItem: (issueId: string, text: string) => void
}

export const IssueDetailDrawer = memo(function IssueDetailDrawer({
  issue,
  checklist,
  projects,
  sectionsByProject,
  labelsCatalog,
  onClose,
  onUpdateIssue,
  onToggleComplete,
  onDeleteIssue,
  onAppendChecklistItem,
}: PureIssueDetailDrawerProps) {
  const [titleDraft, setTitleDraft] = useState('')
  const [newStepText, setNewStepText] = useState('')
  const [customLabel, setCustomLabel] = useState('')

  useEffect(() => {
    if (issue) {
      setTitleDraft(issue.title)
    }
  }, [issue])

  if (!issue) return null

  const availableSections = sectionsByProject.get(issue.projectId) ?? []

  const commitTitle = () => {
    const trimmed = titleDraft.trim()
    if (trimmed && trimmed !== issue.title) {
      onUpdateIssue(issue.id, { title: trimmed })
    } else {
      setTitleDraft(issue.title)
    }
  }

  const toggleLabel = (label: string) => {
    const exists = issue.labels.includes(label)
    const next = exists
      ? issue.labels.filter((l) => l !== label)
      : [...issue.labels, label]
    onUpdateIssue(issue.id, { labels: next })
  }

  const handleAddCustomLabel = (e: FormEvent) => {
    e.preventDefault()
    const clean = customLabel.trim().toLowerCase()
    if (!clean) return
    if (!issue.labels.includes(clean)) {
      onUpdateIssue(issue.id, { labels: [...issue.labels, clean] })
    }
    setCustomLabel('')
  }

  const handleAddStep = (e: FormEvent) => {
    e.preventDefault()
    if (!newStepText.trim()) return
    onAppendChecklistItem(issue.id, newStepText.trim())
    setNewStepText('')
  }

  return (
    <aside className="detail-drawer" aria-label="Issue details and Markdown editor">
      <div className="detail-drawer__topbar">
        <span className="detail-drawer__id">{issue.identifier}</span>
        <div className="detail-drawer__topbar-actions">
          <button
            type="button"
            className="icon-btn"
            title="Download issue as .md"
            aria-label="Download issue as Markdown"
            onClick={() =>
              triggerMarkdownDownload(
                `${issue.identifier.toLowerCase()}.md`,
                `# ${issue.title}\n\n${issue.markdown}`
              )
            }
          >
            {DOWNLOAD_ICON}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Delete task"
            aria-label="Delete task"
            onClick={() => onDeleteIssue(issue.id)}
          >
            {TRASH_ICON}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Close panel (Esc)"
            aria-label="Close panel"
            onClick={onClose}
          >
            {CLOSE_ICON}
          </button>
        </div>
      </div>

      <div className="detail-drawer__scroll">
        <div className="detail-title-row">
          <button
            type="button"
            className={`priority-check priority-check--lg priority-check--p${issue.priority} ${
              issue.completed ? 'priority-check--done' : ''
            }`}
            aria-label={issue.completed ? 'Mark incomplete' : 'Mark complete'}
            onClick={() => onToggleComplete(issue.id)}
          >
            <span className="priority-check__tick">{CHECK_TINY_ICON}</span>
          </button>

          <input
            type="text"
            className="detail-title-input"
            value={titleDraft}
            aria-label="Issue title"
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur()
              }
            }}
          />
        </div>

        <div className="detail-props-grid">
          <label className="detail-prop-row">
            <span className="detail-prop-row__label">Project</span>
            <select
              className="composer-chip-select"
              value={issue.projectId}
              onChange={(e) => onUpdateIssue(issue.id, { projectId: e.target.value })}
            >
              <option value="inbox">Inbox</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  # {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="detail-prop-row">
            <span className="detail-prop-row__label">Section</span>
            <select
              className="composer-chip-select"
              value={issue.sectionId}
              onChange={(e) => onUpdateIssue(issue.id, { sectionId: e.target.value })}
            >
              {availableSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name}
                </option>
              ))}
            </select>
          </label>

          <label className="detail-prop-row">
            <span className="detail-prop-row__label">Priority</span>
            <select
              className="composer-chip-select"
              value={issue.priority}
              onChange={(e) =>
                onUpdateIssue(issue.id, { priority: Number(e.target.value) as Priority })
              }
            >
              <option value={1}>P1 · Urgent (Red)</option>
              <option value={2}>P2 · High (Amber)</option>
              <option value={3}>P3 · Medium (Blue)</option>
              <option value={4}>P4 · Normal</option>
            </select>
          </label>

          <label className="detail-prop-row">
            <span className="detail-prop-row__label">Due</span>
            <input
              type="text"
              className="detail-due-input"
              placeholder="Today, Tuesday, Nov 30..."
              value={issue.dueText ?? ''}
              onChange={(e) =>
                onUpdateIssue(issue.id, {
                  dueText: e.target.value.trim() ? e.target.value : null,
                })
              }
            />
          </label>
        </div>

        <div className="detail-labels-section">
          <span className="detail-section-heading">Labels</span>
          <div className="detail-labels-wrap">
            {labelsCatalog.map((lbl) => {
              const active = issue.labels.includes(lbl)
              return (
                <button
                  key={lbl}
                  type="button"
                  className={
                    active ? 'composer-tag-btn composer-tag-btn--active' : 'composer-tag-btn'
                  }
                  onClick={() => toggleLabel(lbl)}
                >
                  {TAG_TINY_ICON}
                  <span>{lbl}</span>
                </button>
              )
            })}
            <form onSubmit={handleAddCustomLabel} className="inline-label-form">
              <input
                type="text"
                className="inline-label-input"
                placeholder="+ tag"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
              />
            </form>
          </div>
        </div>

        <div className="detail-markdown-section">
          <div className="detail-markdown-section__head">
            <span className="detail-section-heading">Markdown Notes &amp; Subtasks</span>
            {checklist !== undefined && checklist.total > 0 ? (
              <span className="detail-checklist-pill">
                {checklist.completed}/{checklist.total} done
              </span>
            ) : null}
          </div>

          <Suspense fallback={EDITOR_FALLBACK}>
            <LazyIssueMarkdownEditor
              issueId={issue.id}
              markdown={issue.markdown}
              onChange={(nextMarkdown) =>
                onUpdateIssue(issue.id, { markdown: nextMarkdown })
              }
            />
          </Suspense>

          <form className="quick-subtask-bar" onSubmit={handleAddStep}>
            <span className="quick-subtask-bar__icon">{PLUS_SMALL_ICON}</span>
            <input
              type="text"
              className="quick-subtask-bar__input"
              placeholder="Append a - [ ] checklist step..."
              value={newStepText}
              onChange={(e) => setNewStepText(e.target.value)}
            />
            {newStepText.trim() ? (
              <button type="submit" className="btn-ghost btn-xs">
                Add
              </button>
            ) : null}
          </form>
        </div>
      </div>
    </aside>
  )
})
