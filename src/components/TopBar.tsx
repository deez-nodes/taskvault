import { memo, useState } from 'react'
import type { ActiveSurface, DisplayLayout, Project } from '../domain/types'
import {
  CHEVRON_LEFT_ICON,
  CHEVRON_RIGHT_ICON,
  DISPLAY_SLIDERS_ICON,
  DOWNLOAD_ICON,
  MARKDOWN_DOC_ICON,
  SIDEBAR_PANEL_ICON,
} from './icons'

export interface PureTopBarProps {
  readonly sidebarCollapsed: boolean
  readonly activeSurface: ActiveSurface
  readonly activeProject: Project | undefined
  readonly displayLayout: DisplayLayout
  readonly showCompleted: boolean
  readonly showIssueIds: boolean
  readonly defaultDocId: string | null
  readonly onToggleSidebar: () => void
  readonly onOpenStudio: (docId: string | null) => void
  readonly onExportCurrentMarkdown: () => void
  readonly onSetDisplayLayout: (layout: DisplayLayout) => void
  readonly onToggleShowCompleted: () => void
  readonly onToggleShowIssueIds: () => void
  readonly onResetDemoData: () => void
}

export const TopBar = memo(function TopBar({
  sidebarCollapsed,
  activeSurface,
  activeProject,
  displayLayout,
  showCompleted,
  showIssueIds,
  defaultDocId,
  onToggleSidebar,
  onOpenStudio,
  onExportCurrentMarkdown,
  onSetDisplayLayout,
  onToggleShowCompleted,
  onToggleShowIssueIds,
  onResetDemoData,
}: PureTopBarProps) {
  const [displayMenuOpen, setDisplayMenuOpen] = useState(false)

  let breadcrumbPrefix = 'My Projects /'
  let breadcrumbCurrent = activeProject?.name ?? ''

  if (activeSurface.kind === 'inbox') {
    breadcrumbPrefix = 'Workspace /'
    breadcrumbCurrent = 'Inbox'
  } else if (activeSurface.kind === 'filters') {
    breadcrumbPrefix = 'Workspace /'
    breadcrumbCurrent = 'Filters & Labels'
  } else if (activeSurface.kind === 'markdown-studio') {
    breadcrumbPrefix = 'Workspace /'
    breadcrumbCurrent = 'Markdown Studio'
  }

  const activeFiltersCount =
    (showCompleted ? 1 : 0) + (showIssueIds ? 1 : 0) + (displayLayout === 'list' ? 1 : 0)

  return (
    <header className="topbar">
      <div className="topbar__left">
        {sidebarCollapsed ? (
          <button
            type="button"
            className="icon-btn"
            title="Expand sidebar"
            aria-label="Expand sidebar"
            onClick={onToggleSidebar}
          >
            {SIDEBAR_PANEL_ICON}
          </button>
        ) : null}

        <div className="topbar__arrows" aria-hidden="true">
          <span className="topbar__arrow">{CHEVRON_LEFT_ICON}</span>
          <span className="topbar__arrow">{CHEVRON_RIGHT_ICON}</span>
        </div>

        <div className="topbar__breadcrumbs">
          <span className="topbar__crumb-muted">{breadcrumbPrefix}</span>
          {breadcrumbCurrent ? (
            <span className="topbar__crumb-current">{breadcrumbCurrent}</span>
          ) : null}
        </div>
      </div>

      <div className="topbar__right">
        {activeSurface.kind !== 'markdown-studio' ? (
          <button
            type="button"
            className="topbar-btn"
            title="Open Markdown Studio (M)"
            onClick={() => onOpenStudio(defaultDocId)}
          >
            {MARKDOWN_DOC_ICON}
            <span>Markdown</span>
          </button>
        ) : null}

        <button
          type="button"
          className="topbar-btn"
          title="Export current view as a .md Markdown file"
          onClick={onExportCurrentMarkdown}
        >
          {DOWNLOAD_ICON}
          <span>Export .md</span>
        </button>

        <div className="display-menu-anchor">
          <button
            type="button"
            className="topbar-btn"
            aria-expanded={displayMenuOpen}
            onClick={() => setDisplayMenuOpen((prev) => !prev)}
          >
            {DISPLAY_SLIDERS_ICON}
            <span>
              Display{activeFiltersCount > 0 ? `: ${activeFiltersCount}` : ': 1'}
            </span>
          </button>

          {displayMenuOpen ? (
            <>
              <div
                className="popover-backdrop"
                onClick={() => setDisplayMenuOpen(false)}
              />
              <div className="display-popover" role="dialog" aria-label="Display options">
                <div className="display-popover__group">
                  <span className="display-popover__label">Layout</span>
                  <div className="layout-segmented">
                    <button
                      type="button"
                      className={
                        displayLayout === 'board'
                          ? 'layout-seg-btn layout-seg-btn--active'
                          : 'layout-seg-btn'
                      }
                      onClick={() => onSetDisplayLayout('board')}
                    >
                      Board
                    </button>
                    <button
                      type="button"
                      className={
                        displayLayout === 'list'
                          ? 'layout-seg-btn layout-seg-btn--active'
                          : 'layout-seg-btn'
                      }
                      onClick={() => onSetDisplayLayout('list')}
                    >
                      To-Do List
                    </button>
                  </div>
                </div>

                <label className="display-toggle-row">
                  <span>Show completed tasks</span>
                  <input
                    type="checkbox"
                    checked={showCompleted}
                    onChange={onToggleShowCompleted}
                  />
                </label>

                <label className="display-toggle-row">
                  <span>Show issue IDs (IT-1)</span>
                  <input
                    type="checkbox"
                    checked={showIssueIds}
                    onChange={onToggleShowIssueIds}
                  />
                </label>

                <div className="display-popover__divider" />
                <button
                  type="button"
                  className="btn-ghost btn-xs display-reset-btn"
                  onClick={() => {
                    onResetDemoData()
                    setDisplayMenuOpen(false)
                  }}
                >
                  Reset sample workspace
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </header>
  )
})
