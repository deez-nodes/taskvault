import { memo, useEffect, useRef, useState } from 'react'
import type { ChecklistProgress, Issue } from '../domain/types'
import {
  CALENDAR_TINY_ICON,
  CHECK_TINY_ICON,
  CHEVRON_DOWN_ICON,
  CHEVRON_RIGHT_ICON,
  NOTE_LINES_ICON,
  PENCIL_ICON,
  SUBTASK_BRANCH_ICON,
  TAG_TINY_ICON,
} from './icons'

export interface PureIssueItemProps {
  readonly issue: Issue
  readonly checklist: ChecklistProgress | undefined
  readonly showIssueId: boolean
  readonly isSelected: boolean
  readonly onSelect: (issueId: string) => void
  readonly onToggleComplete: (issueId: string) => void
  readonly onRename: (issueId: string, nextTitle: string) => void
  readonly onToggleChecklistLine: (issueId: string, lineIndex: number) => void
  readonly onDragStartIssue?: (issueId: string) => void
}

function getDueColorClass(dueText: string): string {
  const lower = dueText.toLowerCase()
  if (lower === 'today') return 'meta-due--today'
  if (lower === 'tuesday' || lower === 'friday') return 'meta-due--purple'
  return 'meta-due--default'
}

// Explicit Variant 1: Pure Memoized Board Card matching the screenshot's surface
export const BoardIssueCard = memo(function BoardIssueCard({
  issue,
  checklist,
  showIssueId,
  isSelected,
  onSelect,
  onToggleComplete,
  onRename,
  onToggleChecklistLine,
  onDragStartIssue,
}: PureIssueItemProps) {
  const [isRenaming, setIsRenaming] = useState(false)
  const [draftTitle, setDraftTitle] = useState(issue.title)
  const [checklistExpanded, setChecklistExpanded] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (isRenaming) {
      setDraftTitle(issue.title)
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isRenaming, issue.title])

  const commitRename = () => {
    const trimmed = draftTitle.trim()
    setIsRenaming(false)
    if (trimmed && trimmed !== issue.title) {
      onRename(issue.id, trimmed)
    }
  }

  const hasChecklist = checklist !== undefined && checklist.total > 0
  const hasNotesIndicator = issue.markdown.trim().length > 0 && !hasChecklist
  const hasMetadata =
    issue.dueText !== null ||
    hasChecklist ||
    issue.labels.length > 0 ||
    hasNotesIndicator ||
    showIssueId

  return (
    <article
      className={
        isSelected
          ? 'issue-card issue-card--selected'
          : issue.completed
            ? 'issue-card issue-card--completed'
            : 'issue-card'
      }
      draggable={!isRenaming}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', issue.id)
        e.dataTransfer.effectAllowed = 'move'
        onDragStartIssue?.(issue.id)
      }}
      onClick={() => {
        if (!isRenaming) onSelect(issue.id)
      }}
    >
      <div className="issue-card__top">
        <button
          type="button"
          className={`priority-check priority-check--p${issue.priority} ${
            issue.completed ? 'priority-check--done' : ''
          }`}
          aria-label={
            issue.completed ? `Mark "${issue.title}" incomplete` : `Complete "${issue.title}"`
          }
          onClick={(e) => {
            e.stopPropagation()
            onToggleComplete(issue.id)
          }}
        >
          <span className="priority-check__tick">{CHECK_TINY_ICON}</span>
        </button>

        <div className="issue-card__body">
          {isRenaming ? (
            <input
              ref={inputRef}
              type="text"
              className="issue-card__rename-input"
              value={draftTitle}
              aria-label="Rename task"
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  commitRename()
                } else if (e.key === 'Escape') {
                  e.preventDefault()
                  setIsRenaming(false)
                }
              }}
            />
          ) : (
            <div
              className={
                issue.titleUrl
                  ? 'issue-card__title issue-card__title--linked'
                  : 'issue-card__title'
              }
              title="Click for Markdown & details · Double-click to rename inline"
              onDoubleClick={(e) => {
                e.stopPropagation()
                setIsRenaming(true)
              }}
            >
              {issue.title}
            </div>
          )}

          {hasMetadata ? (
            <div className="issue-card__meta">
              {showIssueId ? <span className="meta-id">{issue.identifier}</span> : null}

              {issue.dueText !== null ? (
                <span className={`meta-due ${getDueColorClass(issue.dueText)}`}>
                  {CALENDAR_TINY_ICON}
                  <span>{issue.dueText}</span>
                </span>
              ) : null}

              {hasChecklist && checklist ? (
                <button
                  type="button"
                  className="meta-subtasks-btn"
                  title="Expand inline Markdown checklist"
                  onClick={(e) => {
                    e.stopPropagation()
                    setChecklistExpanded((prev) => !prev)
                  }}
                >
                  {SUBTASK_BRANCH_ICON}
                  <span>
                    {checklist.completed}/{checklist.total}
                  </span>
                  {checklistExpanded ? CHEVRON_DOWN_ICON : CHEVRON_RIGHT_ICON}
                </button>
              ) : null}

              {hasNotesIndicator ? (
                <span className="meta-note-indicator" title="Has Markdown notes">
                  {NOTE_LINES_ICON}
                </span>
              ) : null}

              {issue.labels.map((label) => (
                <span key={label} className="meta-label">
                  {TAG_TINY_ICON}
                  <span>{label}</span>
                </span>
              ))}
            </div>
          ) : null}

          {hasChecklist && checklist && checklistExpanded ? (
            <ul
              className="issue-card__inline-checklist"
              onClick={(e) => e.stopPropagation()}
            >
              {checklist.items.map((step) => (
                <li key={step.lineIndex} className="inline-step">
                  <label className="inline-step__label">
                    <input
                      type="checkbox"
                      checked={step.checked}
                      onChange={() => onToggleChecklistLine(issue.id, step.lineIndex)}
                    />
                    <span className={step.checked ? 'inline-step__text--done' : ''}>
                      {step.text}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {!isRenaming ? (
          <button
            type="button"
            className="issue-card__quick-rename"
            title="Rename inline"
            aria-label={`Rename ${issue.title}`}
            onClick={(e) => {
              e.stopPropagation()
              setIsRenaming(true)
            }}
          >
            {PENCIL_ICON}
          </button>
        ) : null}
      </div>
    </article>
  )
})

// Explicit Variant 2: Pure Memoized List Row for compact to-do list scanning
export const ListIssueRow = memo(function ListIssueRow({
  issue,
  checklist,
  showIssueId,
  isSelected,
  onSelect,
  onToggleComplete,
  onRename,
}: PureIssueItemProps) {
  const [isRenaming, setIsRenaming] = useState(false)
  const [draftTitle, setDraftTitle] = useState(issue.title)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (isRenaming) {
      setDraftTitle(issue.title)
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [isRenaming, issue.title])

  const commitRename = () => {
    const trimmed = draftTitle.trim()
    setIsRenaming(false)
    if (trimmed && trimmed !== issue.title) {
      onRename(issue.id, trimmed)
    }
  }

  return (
    <div
      className={
        isSelected
          ? 'issue-row issue-row--selected'
          : issue.completed
            ? 'issue-row issue-row--completed'
            : 'issue-row'
      }
      onClick={() => {
        if (!isRenaming) onSelect(issue.id)
      }}
    >
      <button
        type="button"
        className={`priority-check priority-check--p${issue.priority} ${
          issue.completed ? 'priority-check--done' : ''
        }`}
        aria-label={
          issue.completed ? `Mark "${issue.title}" incomplete` : `Complete "${issue.title}"`
        }
        onClick={(e) => {
          e.stopPropagation()
          onToggleComplete(issue.id)
        }}
      >
        <span className="priority-check__tick">{CHECK_TINY_ICON}</span>
      </button>

      {showIssueId ? <span className="meta-id">{issue.identifier}</span> : null}

      {isRenaming ? (
        <input
          ref={inputRef}
          type="text"
          className="issue-card__rename-input"
          value={draftTitle}
          aria-label="Rename task"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setDraftTitle(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitRename()
            else if (e.key === 'Escape') setIsRenaming(false)
          }}
        />
      ) : (
        <span
          className="issue-row__title"
          onDoubleClick={(e) => {
            e.stopPropagation()
            setIsRenaming(true)
          }}
        >
          {issue.title}
        </span>
      )}

      <div className="issue-row__meta">
        {checklist !== undefined && checklist.total > 0 ? (
          <span className="meta-subtasks-static">
            {SUBTASK_BRANCH_ICON}
            <span>
              {checklist.completed}/{checklist.total}
            </span>
          </span>
        ) : null}

        {issue.labels.map((label) => (
          <span key={label} className="meta-label">
            {TAG_TINY_ICON}
            <span>{label}</span>
          </span>
        ))}

        {issue.dueText !== null ? (
          <span className={`meta-due ${getDueColorClass(issue.dueText)}`}>
            {CALENDAR_TINY_ICON}
            <span>{issue.dueText}</span>
          </span>
        ) : null}

        <button
          type="button"
          className="issue-card__quick-rename"
          title="Rename inline"
          aria-label={`Rename ${issue.title}`}
          onClick={(e) => {
            e.stopPropagation()
            setIsRenaming(true)
          }}
        >
          {PENCIL_ICON}
        </button>
      </div>
    </div>
  )
})
