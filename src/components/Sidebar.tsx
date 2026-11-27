import { memo, useState, type FormEvent } from 'react'
import type { ActiveSurface, Project } from '../domain/types'
import {
  ADD_CIRCLE_ICON,
  BELL_ICON,
  CHEVRON_DOWN_ICON,
  FILTERS_GRID_ICON,
  HELP_CIRCLE_ICON,
  INBOX_ICON,
  MARKDOWN_DOC_ICON,
  PLUS_SMALL_ICON,
  ProjectHashMark,
  SEARCH_ICON,
  SIDEBAR_PANEL_ICON,
} from './icons'

const PROJECT_SWATCHES = ['#2dd4bf', '#eab308', '#f97316', '#a855f7', '#3b82f6', '#ec4899']

export interface PureSidebarProps {
  readonly workspaceName: string
  readonly collapsed: boolean
  readonly activeSurface: ActiveSurface
  readonly projects: readonly Project[]
  readonly openCountByProject: ReadonlyMap<string, number>
  readonly inboxOpenCount: number
  readonly docsCount: number
  readonly defaultDocId: string | null
  readonly onNavigate: (surface: ActiveSurface) => void
  readonly onOpenQuickCapture: () => void
  readonly onOpenSearch: () => void
  readonly onOpenHelp: () => void
  readonly onToggleSidebar: () => void
  readonly onAddProject: (name: string, color: string) => void
  readonly onToggleFavoriteProject: (projectId: string, nextFavorite: boolean) => void
}

export const Sidebar = memo(function Sidebar({
  workspaceName,
  collapsed,
  activeSurface,
  projects,
  openCountByProject,
  inboxOpenCount,
  docsCount,
  defaultDocId,
  onNavigate,
  onOpenQuickCapture,
  onOpenSearch,
  onOpenHelp,
  onToggleSidebar,
  onAddProject,
  onToggleFavoriteProject,
}: PureSidebarProps) {
  const [creatingProject, setCreatingProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectColor, setNewProjectColor] = useState(PROJECT_SWATCHES[0])

  if (collapsed) return null

  const favoriteProjects = projects.filter((p) => p.favorite)

  const handleCreateProject = (e: FormEvent) => {
    e.preventDefault()
    if (!newProjectName.trim()) return
    onAddProject(newProjectName.trim(), newProjectColor)
    setNewProjectName('')
    setCreatingProject(false)
  }

  return (
    <aside className="sidebar" aria-label="Workspace navigation">
      <div className="sidebar__header">
        <div className="workspace-brand">
          <span className="workspace-avatar" aria-hidden="true">
            m
          </span>
          <span className="workspace-brand__name">{workspaceName}</span>
          <span className="workspace-brand__caret">{CHEVRON_DOWN_ICON}</span>
        </div>
        <div className="sidebar__header-actions">
          <button
            type="button"
            className="icon-btn"
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
            onClick={onOpenHelp}
          >
            {BELL_ICON}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            onClick={onToggleSidebar}
          >
            {SIDEBAR_PANEL_ICON}
          </button>
        </div>
      </div>

      <div className="sidebar__quick-add-wrap">
        <button type="button" className="add-task-cta" onClick={onOpenQuickCapture}>
          <span className="add-task-cta__left">
            {ADD_CIRCLE_ICON}
            <span>Add task</span>
          </span>
          <kbd className="kbd-pill">Q</kbd>
        </button>
      </div>

      <nav className="sidebar__nav">
        <button type="button" className="nav-item" onClick={onOpenSearch}>
          <span className="nav-item__icon">{SEARCH_ICON}</span>
          <span className="nav-item__label">Search</span>
          <kbd className="kbd-subtle">/</kbd>
        </button>

        <button
          type="button"
          className={
            activeSurface.kind === 'inbox' ? 'nav-item nav-item--active' : 'nav-item'
          }
          onClick={() => onNavigate({ kind: 'inbox' })}
        >
          <span className="nav-item__icon">{INBOX_ICON}</span>
          <span className="nav-item__label">Inbox</span>
          {inboxOpenCount > 0 ? (
            <span className="nav-item__count">{inboxOpenCount}</span>
          ) : null}
        </button>

        <button
          type="button"
          className={
            activeSurface.kind === 'filters' ? 'nav-item nav-item--active' : 'nav-item'
          }
          onClick={() =>
            onNavigate({ kind: 'filters', labelFilter: null, priorityFilter: null })
          }
        >
          <span className="nav-item__icon">{FILTERS_GRID_ICON}</span>
          <span className="nav-item__label">Filters &amp; Labels</span>
        </button>

        <button
          type="button"
          className={
            activeSurface.kind === 'markdown-studio'
              ? 'nav-item nav-item--active'
              : 'nav-item'
          }
          onClick={() =>
            onNavigate({ kind: 'markdown-studio', docId: defaultDocId })
          }
        >
          <span className="nav-item__icon">{MARKDOWN_DOC_ICON}</span>
          <span className="nav-item__label">Markdown Studio</span>
          <span className="nav-item__count">{docsCount > 0 ? `${docsCount} .md` : 'M'}</span>
        </button>
      </nav>

      <div className="sidebar__section">
        <div className="sidebar__section-title">Favorites</div>
        {favoriteProjects.length > 0 ? (
          <div className="sidebar__project-list">
            {favoriteProjects.map((project) => {
              const count = openCountByProject.get(project.id) ?? 0
              const isActive =
                activeSurface.kind === 'project' && activeSurface.projectId === project.id
              return (
                <button
                  key={`fav-${project.id}`}
                  type="button"
                  className={
                    isActive ? 'project-nav-item project-nav-item--active' : 'project-nav-item'
                  }
                  onClick={() => onNavigate({ kind: 'project', projectId: project.id })}
                >
                  <ProjectHashMark color={project.color} />
                  <span className="project-nav-item__name">{project.name}</span>
                  {count > 0 ? <span className="project-nav-item__count">{count}</span> : null}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="sidebar__empty-hint">Star a project to pin it here</div>
        )}
      </div>

      <div className="sidebar__section sidebar__section--grow">
        <div className="sidebar__section-header">
          <span className="sidebar__section-title">My Projects</span>
          <button
            type="button"
            className="icon-btn icon-btn--xs"
            title="New project"
            aria-label="New project"
            onClick={() => setCreatingProject((prev) => !prev)}
          >
            {PLUS_SMALL_ICON}
          </button>
        </div>

        {creatingProject ? (
          <form className="new-project-popover" onSubmit={handleCreateProject}>
            <input
              type="text"
              className="new-project-input"
              placeholder="Project name..."
              autoFocus
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setCreatingProject(false)
              }}
            />
            <div className="swatch-row">
              {PROJECT_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  className={
                    newProjectColor === swatch ? 'swatch-dot swatch-dot--active' : 'swatch-dot'
                  }
                  style={{ backgroundColor: swatch }}
                  aria-label={`Color ${swatch}`}
                  onClick={() => setNewProjectColor(swatch)}
                />
              ))}
            </div>
            <div className="new-project-actions">
              <button
                type="button"
                className="btn-ghost btn-xs"
                onClick={() => setCreatingProject(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary btn-xs">
                Create
              </button>
            </div>
          </form>
        ) : null}

        <div className="sidebar__project-list">
          {projects.map((project) => {
            const count = openCountByProject.get(project.id) ?? 0
            const isActive =
              activeSurface.kind === 'project' && activeSurface.projectId === project.id
            return (
              <div
                key={project.id}
                className={
                  isActive ? 'project-nav-item project-nav-item--active' : 'project-nav-item'
                }
              >
                <button
                  type="button"
                  className="project-nav-item__main"
                  onClick={() => onNavigate({ kind: 'project', projectId: project.id })}
                >
                  <ProjectHashMark color={project.color} />
                  <span className="project-nav-item__name">{project.name}</span>
                </button>
                <button
                  type="button"
                  className={
                    project.favorite ? 'star-btn star-btn--active' : 'star-btn'
                  }
                  title={project.favorite ? 'Remove from Favorites' : 'Pin to Favorites'}
                  aria-label={project.favorite ? 'Unpin project' : 'Pin project'}
                  onClick={() => onToggleFavoriteProject(project.id, !project.favorite)}
                >
                  ★
                </button>
                {count > 0 ? <span className="project-nav-item__count">{count}</span> : null}
              </div>
            )
          })}
        </div>
      </div>

      <div className="sidebar__footer">
        <button type="button" className="help-footer-btn" onClick={onOpenHelp}>
          {HELP_CIRCLE_ICON}
          <span>Help &amp; shortcuts</span>
        </button>
      </div>
    </aside>
  )
})
