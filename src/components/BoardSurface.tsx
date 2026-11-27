import { memo, useState, type FormEvent } from 'react'
import type { ChecklistProgress, Issue, Project, Section } from '../domain/types'
import { BoardIssueCard, ListIssueRow } from './IssueCard'
import { InlineSectionComposer, type SubmitTaskPayload } from './TaskComposer'
import {
  CHEVRON_DOWN_ICON,
  CHEVRON_RIGHT_ICON,
  DOTS_HORIZONTAL_ICON,
  PENCIL_ICON,
  PLUS_SMALL_ICON,
  ProjectHashMark,
  SECTION_BOX_PLUS_ICON,
} from './icons'

export interface PureProjectSurfaceProps {
  readonly surfaceId: string
  readonly title: string
  readonly accentColor: string | null
  readonly description: string
  readonly canEditHeader: boolean
  readonly sections: readonly Section[]
  readonly issuesBySection: ReadonlyMap<string, readonly Issue[]>
  readonly checklistByIssueId: ReadonlyMap<string, ChecklistProgress>
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
  readonly selectedIssueId: string | null
  readonly showIssueIds: boolean
  readonly onUpdateHeader?: (patch: { name?: string; description?: string }) => void
  readonly onSelectIssue: (issueId: string) => void
  readonly onToggleComplete: (issueId: string) => void
  readonly onRenameIssue: (issueId: string, nextTitle: string) => void
  readonly onToggleChecklistLine: (issueId: string, lineIndex: number) => void
  readonly onSubmitTask: (payload: SubmitTaskPayload) => void
  readonly onMoveIssue: (payload: {
    readonly issueId: string
    readonly targetProjectId: string
    readonly targetSectionId: string
  }) => void
  readonly onAddSection: (projectId: string, name: string, subtitle?: string) => void
  readonly onUpdateSection: (
    sectionId: string,
    patch: Partial<Pick<Section, 'name' | 'subtitle' | 'collapsed'>>
  ) => void
  readonly onDeleteSection: (sectionId: string) => void
}

const SurfaceHeader = memo(function SurfaceHeader({
  title,
  accentColor,
  description,
  canEditHeader,
  onUpdateHeader,
}: {
  readonly title: string
  readonly accentColor: string | null
  readonly description: string
  readonly canEditHeader: boolean
  readonly onUpdateHeader?: (patch: { name?: string; description?: string }) => void
}) {
  const [editingTitle, setEditingTitle] = useState(false)
  const [draftTitle, setDraftTitle] = useState(title)
  const [editingDesc, setEditingDesc] = useState(false)
  const [draftDesc, setDraftDesc] = useState(description)

  const commitTitle = () => {
    setEditingTitle(false)
    if (draftTitle.trim() && draftTitle.trim() !== title) {
      onUpdateHeader?.({ name: draftTitle.trim() })
    }
  }

  const commitDesc = () => {
    setEditingDesc(false)
    if (draftDesc.trim() !== description) {
      onUpdateHeader?.({ description: draftDesc.trim() })
    }
  }

  return (
    <div className="project-header">
      <div className="project-header__title-row">
        {accentColor !== null ? <ProjectHashMark color={accentColor} size="lg" /> : null}

        {editingTitle && canEditHeader ? (
          <input
            type="text"
            className="project-header__title-input"
            value={draftTitle}
            autoFocus
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle()
              else if (e.key === 'Escape') setEditingTitle(false)
            }}
          />
        ) : (
          <h1
            className="project-header__title"
            onDoubleClick={() => {
              if (canEditHeader) {
                setDraftTitle(title)
                setEditingTitle(true)
              }
            }}
          >
            {title}
          </h1>
        )}

        {canEditHeader && !editingTitle ? (
          <button
            type="button"
            className="project-header__edit-btn"
            title="Rename project"
            aria-label="Rename project"
            onClick={() => {
              setDraftTitle(title)
              setEditingTitle(true)
            }}
          >
            {PENCIL_ICON}
          </button>
        ) : null}
      </div>

      {editingDesc && canEditHeader ? (
        <textarea
          className="project-header__desc-input"
          rows={2}
          value={draftDesc}
          autoFocus
          placeholder="Add project goals or workspace notes..."
          onChange={(e) => setDraftDesc(e.target.value)}
          onBlur={commitDesc}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              commitDesc()
            } else if (e.key === 'Escape') {
              setEditingDesc(false)
            }
          }}
        />
      ) : description ? (
        <p
          className="project-header__desc"
          title={canEditHeader ? 'Click to edit project goals' : undefined}
          onClick={() => {
            if (canEditHeader) {
              setDraftDesc(description)
              setEditingDesc(true)
            }
          }}
        >
          {description}
        </p>
      ) : canEditHeader ? (
        <button
          type="button"
          className="project-header__add-desc"
          onClick={() => {
            setDraftDesc('')
            setEditingDesc(true)
          }}
        >
          + Add project description
        </button>
      ) : null}
    </div>
  )
})

interface SectionColumnProps {
  readonly section: Section
  readonly issues: readonly Issue[]
  readonly checklistByIssueId: ReadonlyMap<string, ChecklistProgress>
  readonly projects: readonly Project[]
  readonly sectionsByProject: ReadonlyMap<string, readonly Section[]>
  readonly labelsCatalog: readonly string[]
  readonly selectedIssueId: string | null
  readonly showIssueIds: boolean
  readonly canDeleteSection: boolean
  readonly onSelectIssue: (issueId: string) => void
  readonly onToggleComplete: (issueId: string) => void
  readonly onRenameIssue: (issueId: string, nextTitle: string) => void
  readonly onToggleChecklistLine: (issueId: string, lineIndex: number) => void
  readonly onSubmitTask: (payload: SubmitTaskPayload) => void
  readonly onDropIssue: (issueId: string, targetSectionId: string) => void
  readonly onUpdateSection: (
    sectionId: string,
    patch: Partial<Pick<Section, 'name' | 'subtitle' | 'collapsed'>>
  ) => void
  readonly onDeleteSection: (sectionId: string) => void
}

const SectionColumn = memo(function SectionColumn({
  section,
  issues,
  checklistByIssueId,
  projects,
  sectionsByProject,
  labelsCatalog,
  selectedIssueId,
  showIssueIds,
  canDeleteSection,
  onSelectIssue,
  onToggleComplete,
  onRenameIssue,
  onToggleChecklistLine,
  onSubmitTask,
  onDropIssue,
  onUpdateSection,
  onDeleteSection,
}: SectionColumnProps) {
  const [composerOpen, setComposerOpen] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [editingSection, setEditingSection] = useState(false)
  const [draftName, setDraftName] = useState(section.name)
  const [draftSubtitle, setDraftSubtitle] = useState(section.subtitle)

  const saveSectionEdit = (e: FormEvent) => {
    e.preventDefault()
    if (draftName.trim()) {
      onUpdateSection(section.id, {
        name: draftName.trim(),
        subtitle: draftSubtitle.trim(),
      })
    }
    setEditingSection(false)
  }

  return (
    <section
      className={dragOver ? 'board-column board-column--dragover' : 'board-column'}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        if (!dragOver) setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        const droppedId = e.dataTransfer.getData('text/plain')
        if (droppedId) {
          onDropIssue(droppedId, section.id)
        }
      }}
    >
      <div className="board-column__header">
        <div className="board-column__heading-row">
          <button
            type="button"
            className="section-collapse-btn"
            aria-label={section.collapsed ? `Expand ${section.name}` : `Collapse ${section.name}`}
            onClick={() =>
              onUpdateSection(section.id, { collapsed: !section.collapsed })
            }
          >
            {section.collapsed ? CHEVRON_RIGHT_ICON : CHEVRON_DOWN_ICON}
          </button>

          <h2
            className="board-column__title"
            onDoubleClick={() => {
              setDraftName(section.name)
              setDraftSubtitle(section.subtitle)
              setEditingSection(true)
            }}
          >
            {section.name}
          </h2>

          <span className="board-column__count">{issues.length}</span>

          <div className="section-menu-anchor">
            <button
              type="button"
              className="icon-btn icon-btn--xs"
              aria-label={`${section.name} options`}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {DOTS_HORIZONTAL_ICON}
            </button>
            {menuOpen ? (
              <>
                <div
                  className="popover-backdrop"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="section-popover">
                  <button
                    type="button"
                    className="section-popover__item"
                    onClick={() => {
                      setDraftName(section.name)
                      setDraftSubtitle(section.subtitle)
                      setEditingSection(true)
                      setMenuOpen(false)
                    }}
                  >
                    Rename / edit subtitle
                  </button>
                  {canDeleteSection ? (
                    <button
                      type="button"
                      className="section-popover__item section-popover__item--danger"
                      onClick={() => {
                        onDeleteSection(section.id)
                        setMenuOpen(false)
                      }}
                    >
                      Delete section
                    </button>
                  ) : null}
                </div>
              </>
            ) : null}
          </div>
        </div>

        {editingSection ? (
          <form className="section-edit-form" onSubmit={saveSectionEdit}>
            <input
              type="text"
              className="new-project-input"
              value={draftName}
              placeholder="Section name"
              autoFocus
              onChange={(e) => setDraftName(e.target.value)}
            />
            <input
              type="text"
              className="new-project-input"
              value={draftSubtitle}
              placeholder="Subtitle (e.g. Capture Ideas. Quick Notes)"
              onChange={(e) => setDraftSubtitle(e.target.value)}
            />
            <div className="new-project-actions">
              <button
                type="button"
                className="btn-ghost btn-xs"
                onClick={() => setEditingSection(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary btn-xs">
                Save
              </button>
            </div>
          </form>
        ) : section.subtitle ? (
          <div className="board-column__subtitle">{section.subtitle}</div>
        ) : null}
      </div>

      {!section.collapsed ? (
        <div className="board-column__cards">
          {issues.map((issue) => (
            <BoardIssueCard
              key={issue.id}
              issue={issue}
              checklist={checklistByIssueId.get(issue.id)}
              showIssueId={showIssueIds}
              isSelected={selectedIssueId === issue.id}
              onSelect={onSelectIssue}
              onToggleComplete={onToggleComplete}
              onRename={onRenameIssue}
              onToggleChecklistLine={onToggleChecklistLine}
            />
          ))}

          {composerOpen ? (
            <InlineSectionComposer
              projectId={section.projectId}
              sectionId={section.id}
              projects={projects}
              sectionsByProject={sectionsByProject}
              labelsCatalog={labelsCatalog}
              onSubmitTask={onSubmitTask}
              onCancel={() => setComposerOpen(false)}
            />
          ) : (
            <button
              type="button"
              className="column-add-task-btn"
              onClick={() => setComposerOpen(true)}
            >
              <span className="column-add-task-btn__plus">{PLUS_SMALL_ICON}</span>
              <span>Add task</span>
            </button>
          )}
        </div>
      ) : null}
    </section>
  )
})

// Explicit Variant 1: Kanban Board Surface matching the screenshot
export const ProjectBoardSurface = memo(function ProjectBoardSurface(
  props: PureProjectSurfaceProps
) {
  const {
    surfaceId,
    title,
    accentColor,
    description,
    canEditHeader,
    sections,
    issuesBySection,
    checklistByIssueId,
    projects,
    sectionsByProject,
    labelsCatalog,
    selectedIssueId,
    showIssueIds,
    onUpdateHeader,
    onSelectIssue,
    onToggleComplete,
    onRenameIssue,
    onToggleChecklistLine,
    onSubmitTask,
    onMoveIssue,
    onAddSection,
    onUpdateSection,
    onDeleteSection,
  } = props

  const [addingSection, setAddingSection] = useState(false)
  const [newSectionName, setNewSectionName] = useState('')
  const [newSectionSubtitle, setNewSectionSubtitle] = useState('')

  const handleAddSection = (e: FormEvent) => {
    e.preventDefault()
    if (!newSectionName.trim()) return
    onAddSection(surfaceId, newSectionName.trim(), newSectionSubtitle.trim())
    setNewSectionName('')
    setNewSectionSubtitle('')
    setAddingSection(false)
  }

  return (
    <div className="surface-canvas">
      <SurfaceHeader
        title={title}
        accentColor={accentColor}
        description={description}
        canEditHeader={canEditHeader}
        onUpdateHeader={onUpdateHeader}
      />

      <div className="board-columns-track">
        {sections.map((section) => (
          <SectionColumn
            key={section.id}
            section={section}
            issues={issuesBySection.get(section.id) ?? []}
            checklistByIssueId={checklistByIssueId}
            projects={projects}
            sectionsByProject={sectionsByProject}
            labelsCatalog={labelsCatalog}
            selectedIssueId={selectedIssueId}
            showIssueIds={showIssueIds}
            canDeleteSection={sections.length > 1}
            onSelectIssue={onSelectIssue}
            onToggleComplete={onToggleComplete}
            onRenameIssue={onRenameIssue}
            onToggleChecklistLine={onToggleChecklistLine}
            onSubmitTask={onSubmitTask}
            onDropIssue={(issueId, targetSectionId) =>
              onMoveIssue({
                issueId,
                targetProjectId: surfaceId,
                targetSectionId,
              })
            }
            onUpdateSection={onUpdateSection}
            onDeleteSection={onDeleteSection}
          />
        ))}

        <div className="add-section-slot">
          {addingSection ? (
            <form className="add-section-form" onSubmit={handleAddSection}>
              <input
                type="text"
                className="new-project-input"
                placeholder="Section name (e.g. In Review)"
                autoFocus
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setAddingSection(false)
                }}
              />
              <input
                type="text"
                className="new-project-input"
                placeholder="Optional subtitle"
                value={newSectionSubtitle}
                onChange={(e) => setNewSectionSubtitle(e.target.value)}
              />
              <div className="new-project-actions">
                <button
                  type="button"
                  className="btn-ghost btn-xs"
                  onClick={() => setAddingSection(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary btn-xs">
                  Add section
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              className="add-section-pill"
              onClick={() => setAddingSection(true)}
            >
              {SECTION_BOX_PLUS_ICON}
              <span>Add section</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
})

// Explicit Variant 2: Clean Single-Column To-Do List Surface
export const ProjectListSurface = memo(function ProjectListSurface(
  props: PureProjectSurfaceProps
) {
  const {
    title,
    accentColor,
    description,
    canEditHeader,
    sections,
    issuesBySection,
    checklistByIssueId,
    projects,
    sectionsByProject,
    labelsCatalog,
    selectedIssueId,
    showIssueIds,
    onUpdateHeader,
    onSelectIssue,
    onToggleComplete,
    onRenameIssue,
    onToggleChecklistLine,
    onSubmitTask,
  } = props

  const [activeComposerSection, setActiveComposerSection] = useState<string | null>(null)

  return (
    <div className="surface-canvas surface-canvas--narrow">
      <SurfaceHeader
        title={title}
        accentColor={accentColor}
        description={description}
        canEditHeader={canEditHeader}
        onUpdateHeader={onUpdateHeader}
      />

      <div className="list-sections-stack">
        {sections.map((section) => {
          const issues = issuesBySection.get(section.id) ?? []
          return (
            <section key={section.id} className="list-section-block">
              <div className="list-section-block__header">
                <h2 className="board-column__title">{section.name}</h2>
                <span className="board-column__count">{issues.length}</span>
                {section.subtitle ? (
                  <span className="list-section-block__sub">· {section.subtitle}</span>
                ) : null}
              </div>

              <div className="list-rows-container">
                {issues.map((issue) => (
                  <ListIssueRow
                    key={issue.id}
                    issue={issue}
                    checklist={checklistByIssueId.get(issue.id)}
                    showIssueId={showIssueIds}
                    isSelected={selectedIssueId === issue.id}
                    onSelect={onSelectIssue}
                    onToggleComplete={onToggleComplete}
                    onRename={onRenameIssue}
                    onToggleChecklistLine={onToggleChecklistLine}
                  />
                ))}
              </div>

              {activeComposerSection === section.id ? (
                <InlineSectionComposer
                  projectId={section.projectId}
                  sectionId={section.id}
                  projects={projects}
                  sectionsByProject={sectionsByProject}
                  labelsCatalog={labelsCatalog}
                  onSubmitTask={onSubmitTask}
                  onCancel={() => setActiveComposerSection(null)}
                />
              ) : (
                <button
                  type="button"
                  className="column-add-task-btn"
                  onClick={() => setActiveComposerSection(section.id)}
                >
                  <span className="column-add-task-btn__plus">{PLUS_SMALL_ICON}</span>
                  <span>Add task</span>
                </button>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
})
