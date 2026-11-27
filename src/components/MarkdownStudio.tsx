import { Suspense, lazy, memo, useRef, useState } from 'react'
import { extractChecklistProgress } from '../domain/markdown'
import type { MarkdownDoc, Project } from '../domain/types'
import {
  DOWNLOAD_ICON,
  MARKDOWN_DOC_ICON,
  PLUS_SMALL_ICON,
  TRASH_ICON,
  UPLOAD_ICON,
} from './icons'

const LazyStudioMarkdownEditor = lazy(() =>
  import('./CodeMirrorSurface').then((m) => ({ default: m.StudioMarkdownEditor }))
)

const STUDIO_EDITOR_FALLBACK = (
  <div className="md-loading-skeleton">Loading Markdown Studio…</div>
)

export interface PureMarkdownStudioProps {
  readonly docs: readonly MarkdownDoc[]
  readonly activeDocId: string | null
  readonly projects: readonly Project[]
  readonly onSelectDoc: (docId: string) => void
  readonly onAddDoc: (payload: {
    readonly title: string
    readonly fileName?: string
    readonly content?: string
    readonly linkedProjectId?: string | null
  }) => void
  readonly onUpdateDoc: (
    docId: string,
    patch: Partial<Pick<MarkdownDoc, 'title' | 'fileName' | 'content' | 'linkedProjectId'>>
  ) => void
  readonly onDeleteDoc: (docId: string) => void
  readonly onPromoteChecklistItems: (items: readonly string[], targetProjectId: string) => void
}

export function triggerMarkdownDownload(fileName: string, content: string): void {
  const safeName = fileName.endsWith('.md') ? fileName : `${fileName}.md`
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = safeName
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

export const MarkdownStudioSurface = memo(function MarkdownStudioSurface({
  docs,
  activeDocId,
  projects,
  onSelectDoc,
  onAddDoc,
  onUpdateDoc,
  onDeleteDoc,
  onPromoteChecklistItems,
}: PureMarkdownStudioProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [promotedNotice, setPromotedNotice] = useState<string | null>(null)

  const currentDoc = docs.find((d) => d.id === activeDocId) ?? docs[0] ?? null
  const checklist = currentDoc ? extractChecklistProgress(currentDoc.content) : null
  const uncheckedItems = checklist
    ? checklist.items.filter((item) => !item.checked).map((item) => item.text)
    : []

  const handleOpenLocalFile = async (file: File | undefined) => {
    if (!file) return
    const text = await file.text()
    const baseTitle = file.name.replace(/\.(md|markdown|txt)$/i, '')
    onAddDoc({
      title: baseTitle || 'Imported Markdown',
      fileName: file.name.endsWith('.md') ? file.name : `${baseTitle}.md`,
      content: text,
      linkedProjectId: 'proj-issuetracker',
    })
  }

  const handlePromoteUnchecked = () => {
    if (!currentDoc || uncheckedItems.length === 0) return
    const targetProjectId = currentDoc.linkedProjectId ?? 'proj-issuetracker'
    onPromoteChecklistItems(uncheckedItems, targetProjectId)
    setPromotedNotice(
      `Sent ${uncheckedItems.length} task${uncheckedItems.length > 1 ? 's' : ''} to board`
    )
    window.setTimeout(() => setPromotedNotice(null), 2600)
  }

  return (
    <div className="studio-layout">
      <aside className="studio-shelf" aria-label="Markdown documents">
        <div className="studio-shelf__header">
          <div className="studio-shelf__title">
            {MARKDOWN_DOC_ICON}
            <span>Markdown Files</span>
          </div>
          <div className="studio-shelf__actions">
            <button
              type="button"
              className="btn-ghost btn-xs"
              title="Open a .md file from your computer"
              onClick={() => fileInputRef.current?.click()}
            >
              {UPLOAD_ICON}
              <span>Open .md</span>
            </button>
            <button
              type="button"
              className="btn-primary btn-xs"
              onClick={() =>
                onAddDoc({
                  title: `Draft Note ${docs.length + 1}`,
                  content: `# Draft Note ${docs.length + 1}\n\n- [ ] First actionable item\n`,
                  linkedProjectId: 'proj-issuetracker',
                })
              }
            >
              {PLUS_SMALL_ICON}
              <span>New</span>
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            hidden
            onChange={(e) => {
              const chosen = e.target.files?.[0]
              void handleOpenLocalFile(chosen)
              e.target.value = ''
            }}
          />
        </div>

        <div className="studio-doc-list">
          {docs.map((doc) => {
            const isActive = currentDoc?.id === doc.id
            return (
              <button
                key={doc.id}
                type="button"
                className={
                  isActive ? 'studio-doc-item studio-doc-item--active' : 'studio-doc-item'
                }
                onClick={() => onSelectDoc(doc.id)}
              >
                <span className="studio-doc-item__title">{doc.title}</span>
                <span className="studio-doc-item__file">{doc.fileName}</span>
              </button>
            )
          })}
        </div>
      </aside>

      {currentDoc ? (
        <div className="studio-main">
          <div className="studio-doc-header">
            <div className="studio-doc-header__titles">
              <input
                type="text"
                className="studio-title-input"
                value={currentDoc.title}
                aria-label="Document title"
                onChange={(e) =>
                  onUpdateDoc(currentDoc.id, { title: e.target.value })
                }
              />
              <div className="studio-meta-bar">
                <input
                  type="text"
                  className="studio-filename-input"
                  value={currentDoc.fileName}
                  aria-label="Markdown file name"
                  onChange={(e) =>
                    onUpdateDoc(currentDoc.id, { fileName: e.target.value })
                  }
                />
                <select
                  className="composer-chip-select"
                  aria-label="Linked project for task promotion"
                  value={currentDoc.linkedProjectId ?? 'inbox'}
                  onChange={(e) =>
                    onUpdateDoc(currentDoc.id, {
                      linkedProjectId: e.target.value === 'inbox' ? null : e.target.value,
                    })
                  }
                >
                  <option value="inbox">Send tasks to: Inbox</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      Send tasks to: # {proj.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="studio-doc-header__btns">
              {uncheckedItems.length > 0 ? (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={handlePromoteUnchecked}
                  title="Create tracked issues from all unchecked - [ ] lines"
                >
                  + Promote {uncheckedItems.length} task{uncheckedItems.length > 1 ? 's' : ''} to
                  Board
                </button>
              ) : null}

              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() =>
                  triggerMarkdownDownload(currentDoc.fileName, currentDoc.content)
                }
              >
                {DOWNLOAD_ICON}
                <span>Save .md</span>
              </button>

              {docs.length > 1 ? (
                <button
                  type="button"
                  className="icon-btn"
                  title="Delete document"
                  aria-label="Delete document"
                  onClick={() => onDeleteDoc(currentDoc.id)}
                >
                  {TRASH_ICON}
                </button>
              ) : null}
            </div>
          </div>

          {promotedNotice ? (
            <div className="studio-toast" role="status">
              {promotedNotice}
            </div>
          ) : null}

          <Suspense fallback={STUDIO_EDITOR_FALLBACK}>
            <LazyStudioMarkdownEditor
              docId={currentDoc.id}
              content={currentDoc.content}
              onChange={(nextContent) =>
                onUpdateDoc(currentDoc.id, { content: nextContent })
              }
              footerHint={
                <span className="md-hint">
                  Live mode hides syntax on inactive lines · Click [ ] checkboxes directly
                </span>
              }
            />
          </Suspense>
        </div>
      ) : null}
    </div>
  )
})
