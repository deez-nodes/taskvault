import { memo, useMemo, useState, type FormEvent } from 'react'
import type { ChecklistProgress, Issue, Priority } from '../domain/types'
import { ListIssueRow } from './IssueCard'
import { TAG_TINY_ICON } from './icons'

export interface PureFiltersSurfaceProps {
  readonly issues: readonly Issue[]
  readonly labelsCatalog: readonly string[]
  readonly checklistByIssueId: ReadonlyMap<string, ChecklistProgress>
  readonly activeLabel: string | null
  readonly activePriority: Priority | null
  readonly selectedIssueId: string | null
  readonly showIssueIds: boolean
  readonly onChangeFilters: (labelFilter: string | null, priorityFilter: Priority | null) => void
  readonly onAddLabelToCatalog: (label: string) => void
  readonly onSelectIssue: (issueId: string) => void
  readonly onToggleComplete: (issueId: string) => void
  readonly onRenameIssue: (issueId: string, nextTitle: string) => void
  readonly onToggleChecklistLine: (issueId: string, lineIndex: number) => void
}

export const FiltersAndLabelsSurface = memo(function FiltersAndLabelsSurface({
  issues,
  labelsCatalog,
  checklistByIssueId,
  activeLabel,
  activePriority,
  selectedIssueId,
  showIssueIds,
  onChangeFilters,
  onAddLabelToCatalog,
  onSelectIssue,
  onToggleComplete,
  onRenameIssue,
  onToggleChecklistLine,
}: PureFiltersSurfaceProps) {
  const [newLabel, setNewLabel] = useState('')

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      if (issue.completed) return false
      if (activePriority !== null && issue.priority !== activePriority) return false
      if (activeLabel !== null && !issue.labels.includes(activeLabel)) return false
      return true
    })
  }, [issues, activePriority, activeLabel])

  const handleCreateLabel = (e: FormEvent) => {
    e.preventDefault()
    if (!newLabel.trim()) return
    onAddLabelToCatalog(newLabel.trim().toLowerCase())
    setNewLabel('')
  }

  return (
    <div className="surface-canvas surface-canvas--narrow">
      <div className="project-header">
        <h1 className="project-header__title">Filters &amp; Labels</h1>
        <p className="project-header__desc">
          Slice across Inbox and all projects by priority or tag without losing your place.
        </p>
      </div>

      <div className="filters-bar">
        <div className="filters-group">
          <span className="filters-group__label">Priority</span>
          <div className="filters-pills">
            {([1, 2, 3, 4] as const).map((p) => {
              const isSelected = activePriority === p
              return (
                <button
                  key={p}
                  type="button"
                  className={
                    isSelected
                      ? `filter-pill filter-pill--active filter-pill--p${p}`
                      : `filter-pill filter-pill--p${p}`
                  }
                  onClick={() =>
                    onChangeFilters(activeLabel, isSelected ? null : p)
                  }
                >
                  P{p}
                </button>
              )
            })}
          </div>
        </div>

        <div className="filters-group">
          <span className="filters-group__label">Labels</span>
          <div className="filters-pills">
            {labelsCatalog.map((label) => {
              const isSelected = activeLabel === label
              return (
                <button
                  key={label}
                  type="button"
                  className={
                    isSelected ? 'filter-pill filter-pill--active' : 'filter-pill'
                  }
                  onClick={() =>
                    onChangeFilters(isSelected ? null : label, activePriority)
                  }
                >
                  {TAG_TINY_ICON}
                  <span>{label}</span>
                </button>
              )
            })}

            <form className="inline-label-form" onSubmit={handleCreateLabel}>
              <input
                type="text"
                className="inline-label-input"
                placeholder="+ new label"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
            </form>
          </div>
        </div>
      </div>

      <div className="list-section-block">
        <div className="list-section-block__header">
          <h2 className="board-column__title">Matching Open Tasks</h2>
          <span className="board-column__count">{filteredIssues.length}</span>
          {activeLabel !== null || activePriority !== null ? (
            <button
              type="button"
              className="btn-ghost btn-xs"
              onClick={() => onChangeFilters(null, null)}
            >
              Clear filters
            </button>
          ) : null}
        </div>

        <div className="list-rows-container">
          {filteredIssues.length > 0 ? (
            filteredIssues.map((issue) => (
              <ListIssueRow
                key={issue.id}
                issue={issue}
                checklist={checklistByIssueId.get(issue.id)}
                showIssueId={showIssueIds || true}
                isSelected={selectedIssueId === issue.id}
                onSelect={onSelectIssue}
                onToggleComplete={onToggleComplete}
                onRename={onRenameIssue}
                onToggleChecklistLine={onToggleChecklistLine}
              />
            ))
          ) : (
            <div className="empty-state-box">No open tasks match the selected filters.</div>
          )}
        </div>
      </div>
    </div>
  )
})
