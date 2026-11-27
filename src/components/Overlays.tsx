import { memo, useDeferredValue, useMemo, useState } from 'react'
import type { Issue, MarkdownDoc, Project, Section } from '../domain/types'
import { QuickCaptureComposer, type SubmitTaskPayload } from './TaskComposer'
import { CLOSE_ICON, MARKDOWN_DOC_ICON, SEARCH_ICON } from './icons'

export const QuickCaptureDialog = memo(function QuickCaptureDialog({
  open,
  defaultProjectId,
  defaultSectionId,
  projects,
  sectionsByProject,
  labelsCatalog,
  inputRef,
  onSubmitTask,
  onClose,
}: {
  readonly open: boolean
  readonly defaultProjectId: string
  readonly defaultSectionId: string
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
  readonly inputRef?: React.RefObject<HTMLInputElement | null>
  readonly onSubmitTask: (payload: SubmitTaskPayload) => void
  readonly onClose: () => void
}) {
  if (!open) return null

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Quick capture task"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-card modal-card--capture">
        <div className="modal-card__head">
          <span className="modal-card__badge">Quick Capture</span>
          <button
            type="button"
            className="icon-btn icon-btn--xs"
            aria-label="Close quick capture"
            onClick={onClose}
          >
            {CLOSE_ICON}
          </button>
        </div>
        <QuickCaptureComposer
          defaultProjectId={defaultProjectId}
          defaultSectionId={defaultSectionId}
          projects={projects}
          sectionsByProject={sectionsByProject}
          labelsCatalog={labelsCatalog}
          inputRef={inputRef}
          onSubmitTask={onSubmitTask}
          onCancel={onClose}
        />
      </div>
    </div>
  )
})

// Uses useDeferredValue per vercel-react-best-practices (rerender-use-deferred-value)
export const SearchDialog = memo(function SearchDialog({
  open,
  issues,
  docs,
  projectById,
  onSelectIssue,
  onSelectDoc,
  onClose,
}: {
  readonly open: boolean
  readonly issues: readonly Issue[]
  readonly docs: readonly MarkdownDoc[]
  readonly projectById: ReadonlyMap<string, Project>
  readonly onSelectIssue: (issue: Issue) => void
  readonly onSelectDoc: (docId: string) => void
  readonly onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    if (!q) {
      return {
        matchedIssues: issues.slice(0, 8),
        matchedDocs: docs.slice(0, 4),
      }
    }
    const matchedIssues = issues
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.markdown.toLowerCase().includes(q) ||
          item.identifier.toLowerCase().includes(q) ||
          item.labels.some((l) => l.includes(q))
      )
      .slice(0, 12)

    const matchedDocs = docs.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q)
    )

    return { matchedIssues, matchedDocs }
  }, [deferredQuery, issues, docs])

  if (!open) return null

  const isStale = query !== deferredQuery

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search workspace"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-card modal-card--search">
        <div className="search-input-bar">
          <span className="search-input-bar__icon">{SEARCH_ICON}</span>
          <input
            type="text"
            className="search-input-bar__field"
            placeholder="Search tasks, #labels, IDs, or Markdown documents..."
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="kbd-subtle">ESC</kbd>
        </div>

        <div
          className="search-results-scroll"
          style={{ opacity: isStale ? 0.72 : 1 }}
        >
          {results.matchedDocs.length > 0 ? (
            <div className="search-group">
              <div className="search-group__title">Markdown Documents</div>
              {results.matchedDocs.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  className="search-hit"
                  onClick={() => {
                    onSelectDoc(doc.id)
                    onClose()
                  }}
                >
                  <span className="search-hit__icon">{MARKDOWN_DOC_ICON}</span>
                  <span className="search-hit__main">{doc.title}</span>
                  <span className="search-hit__sub">{doc.fileName}</span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="search-group">
            <div className="search-group__title">Tasks &amp; Issues</div>
            {results.matchedIssues.length > 0 ? (
              results.matchedIssues.map((issue) => {
                const projectName =
                  issue.projectId === 'inbox'
                    ? 'Inbox'
                    : `# ${projectById.get(issue.projectId)?.name ?? 'Project'}`
                return (
                  <button
                    key={issue.id}
                    type="button"
                    className="search-hit"
                    onClick={() => {
                      onSelectIssue(issue)
                      onClose()
                    }}
                  >
                    <span className={`priority-dot priority-dot--p${issue.priority}`} />
                    <span className="search-hit__main">{issue.title}</span>
                    <span className="search-hit__sub">{projectName}</span>
                  </button>
                )
              })
            ) : (
              <div className="empty-state-box">No matching items found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

export const ShortcutsHelpDialog = memo(function ShortcutsHelpDialog({
  open,
  onClose,
}: {
  readonly open: boolean
  readonly onClose: () => void
}) {
  if (!open) return null

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-card modal-card--help">
        <div className="modal-card__head">
          <span className="modal-card__badge">Fast Navigation &amp; Markdown Tips</span>
          <button
            type="button"
            className="icon-btn icon-btn--xs"
            aria-label="Close help"
            onClick={onClose}
          >
            {CLOSE_ICON}
          </button>
        </div>

        <div className="shortcuts-list">
          <div className="shortcut-row">
            <span>Quick Capture task from anywhere</span>
            <kbd className="kbd-pill">Q</kbd>
          </div>
          <div className="shortcut-row">
            <span>Search tasks &amp; Markdown docs</span>
            <span>
              <kbd className="kbd-pill">/</kbd> or <kbd className="kbd-pill">Ctrl+K</kbd>
            </span>
          </div>
          <div className="shortcut-row">
            <span>Open Markdown Studio</span>
            <kbd className="kbd-pill">M</kbd>
          </div>
          <div className="shortcut-row">
            <span>Jump to Inbox</span>
            <kbd className="kbd-pill">I</kbd>
          </div>
          <div className="shortcut-row">
            <span>Rename any task right in place</span>
            <span>Double-click title or click ✎</span>
          </div>
          <div className="shortcut-row">
            <span>Quick-parse tokens when adding a task</span>
            <span>
              <code>p1</code>–<code>p4</code>, <code>#tag</code>, <code>@tuesday</code>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
})
