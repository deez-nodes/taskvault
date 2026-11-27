import { useCallback, useEffect } from 'react'
import { ProjectBoardSurface, ProjectListSurface } from './components/BoardSurface'
import { FiltersAndLabelsSurface } from './components/FiltersSurface'
import { IssueDetailDrawer } from './components/IssueDetailDrawer'
import { MarkdownStudioSurface, triggerMarkdownDownload } from './components/MarkdownStudio'
import { QuickCaptureDialog, SearchDialog, ShortcutsHelpDialog } from './components/Overlays'
import { Sidebar } from './components/Sidebar'
import type { SubmitTaskPayload } from './components/TaskComposer'
import { TopBar } from './components/TopBar'
import type { Issue, Priority } from './domain/types'
import { TrackerProvider, useTracker } from './store/TrackerProvider'

function exportSurfaceToMarkdown(
  title: string,
  description: string,
  sections: readonly { readonly id: string; readonly name: string; readonly subtitle: string }[],
  issuesBySection: ReadonlyMap<string, readonly Issue[]>
): string {
  const lines: string[] = [`# ${title}`, '']
  if (description) {
    lines.push(`> ${description}`, '')
  }

  for (const section of sections) {
    lines.push(`## ${section.name}`)
    if (section.subtitle) {
      lines.push(`_${section.subtitle}_`)
    }
    lines.push('')
    const items = issuesBySection.get(section.id) ?? []
    if (items.length === 0) {
      lines.push('- _(empty)_')
    } else {
      for (const issue of items) {
        const mark = issue.completed ? 'x' : ' '
        const meta: string[] = []
        if (issue.priority < 4) meta.push(`P${issue.priority}`)
        if (issue.dueText) meta.push(`@${issue.dueText}`)
        for (const lbl of issue.labels) meta.push(`#${lbl}`)
        const suffix = meta.length > 0 ? ` (${meta.join(' ')})` : ''
        lines.push(`- [${mark}] **${issue.title}**${suffix}`)
      }
    }
    lines.push('')
  }

  return lines.join('\n')
}

function WorkspaceShell() {
  const { state, actions, meta } = useTracker()
  const { workspace, activeSurface, selectedIssueId, derived } = state

  // Preload CodeMirror 6 chunk during browser idle time (js-request-idle-callback & bundle-preload)
  useEffect(() => {
    const warm = () => {
      void import('./components/CodeMirrorSurface')
    }
    if ('requestIdleCallback' in window) {
      const handle = window.requestIdleCallback(warm)
      return () => window.cancelIdleCallback(handle)
    }
    const timer = globalThis.setTimeout(warm, 250)
    return () => globalThis.clearTimeout(timer)
  }, [])

  const activeProject =
    activeSurface.kind === 'project'
      ? derived.projectById.get(activeSurface.projectId) ?? workspace.projects[0]
      : undefined

  const defaultCaptureProjectId =
    activeSurface.kind === 'project' ? activeSurface.projectId : 'inbox'
  const defaultCaptureSectionId =
    derived.sectionsByProject.get(defaultCaptureProjectId)?.[0]?.id ?? 'sec-inbox-triage'

  const defaultDocId = workspace.docs[0]?.id ?? null

  const handleSubmitTask = useCallback(
    (payload: SubmitTaskPayload) => {
      actions.addIssue(payload)
    },
    [actions]
  )

  const handleRenameIssue = useCallback(
    (issueId: string, nextTitle: string) => {
      actions.updateIssue(issueId, { title: nextTitle })
    },
    [actions]
  )

  const handleToggleFavoriteProject = useCallback(
    (projectId: string, nextFavorite: boolean) => {
      actions.updateProject(projectId, { favorite: nextFavorite })
    },
    [actions]
  )

  const handleUpdateActiveProjectHeader = useCallback(
    (patch: { name?: string; description?: string }) => {
      if (activeProject) {
        actions.updateProject(activeProject.id, patch)
      }
    },
    [activeProject, actions]
  )

  const handleChangeFilters = useCallback(
    (labelFilter: string | null, priorityFilter: Priority | null) => {
      actions.navigateSurface({ kind: 'filters', labelFilter, priorityFilter })
    },
    [actions]
  )

  const handleAddLabelToCatalog = useCallback(
    (label: string) => {
      actions.addLabelToCatalog(label)
      actions.navigateSurface({
        kind: 'filters',
        labelFilter: label,
        priorityFilter:
          activeSurface.kind === 'filters' ? activeSurface.priorityFilter : null,
      })
    },
    [actions, activeSurface]
  )

  const handleSelectSearchIssue = useCallback(
    (issue: Issue) => {
      if (issue.projectId === 'inbox') {
        actions.navigateSurface({ kind: 'inbox' })
      } else {
        actions.navigateSurface({ kind: 'project', projectId: issue.projectId })
      }
      actions.selectIssue(issue.id)
    },
    [actions]
  )

  const handleSelectStudioDoc = useCallback(
    (docId: string) => {
      actions.navigateSurface({ kind: 'markdown-studio', docId })
    },
    [actions]
  )

  const handlePromoteChecklistItems = useCallback(
    (items: readonly string[], targetProjectId: string) => {
      for (const title of items) {
        actions.addIssue({
          projectId: targetProjectId,
          title,
          priority: 3,
          labels: ['capture'],
        })
      }
    },
    [actions]
  )

  const handleExportCurrentMarkdown = useCallback(() => {
    if (activeSurface.kind === 'markdown-studio') {
      const doc =
        workspace.docs.find((d) => d.id === activeSurface.docId) ?? workspace.docs[0]
      if (doc) {
        triggerMarkdownDownload(doc.fileName, doc.content)
      }
      return
    }

    if (activeSurface.kind === 'inbox') {
      const secs = derived.sectionsByProject.get('inbox') ?? []
      const md = exportSurfaceToMarkdown(
        'Inbox',
        'Captured tasks and iterative notes in Butter.',
        secs,
        derived.issuesBySection
      )
      triggerMarkdownDownload('inbox.md', md)
      return
    }

    if (activeProject) {
      const secs = derived.sectionsByProject.get(activeProject.id) ?? []
      const md = exportSurfaceToMarkdown(
        activeProject.name,
        activeProject.description,
        secs,
        derived.issuesBySection
      )
      triggerMarkdownDownload(`${activeProject.name.toLowerCase()}.md`, md)
    }
  }, [activeSurface, workspace.docs, derived, activeProject])

  const ProjectSurfaceComponent =
    workspace.displayLayout === 'board' ? ProjectBoardSurface : ProjectListSurface

  return (
    <div className="app-frame">
      <Sidebar
        workspaceName={workspace.workspaceName}
        collapsed={state.sidebarCollapsed}
        activeSurface={activeSurface}
        projects={workspace.projects}
        openCountByProject={derived.openCountByProject}
        inboxOpenCount={derived.inboxOpenCount}
        docsCount={workspace.docs.length}
        defaultDocId={defaultDocId}
        onNavigate={actions.navigateSurface}
        onOpenQuickCapture={actions.openQuickCapture}
        onOpenSearch={actions.openSearch}
        onOpenHelp={actions.openHelp}
        onToggleSidebar={actions.toggleSidebar}
        onAddProject={actions.addProject}
        onToggleFavoriteProject={handleToggleFavoriteProject}
      />

      <div className="main-stage">
        <TopBar
          sidebarCollapsed={state.sidebarCollapsed}
          activeSurface={activeSurface}
          activeProject={activeProject}
          displayLayout={workspace.displayLayout}
          showCompleted={workspace.showCompleted}
          showIssueIds={workspace.showIssueIds}
          defaultDocId={defaultDocId}
          onToggleSidebar={actions.toggleSidebar}
          onOpenStudio={(docId) =>
            actions.navigateSurface({ kind: 'markdown-studio', docId })
          }
          onExportCurrentMarkdown={handleExportCurrentMarkdown}
          onSetDisplayLayout={actions.setDisplayLayout}
          onToggleShowCompleted={actions.toggleShowCompleted}
          onToggleShowIssueIds={actions.toggleShowIssueIds}
          onResetDemoData={actions.resetDemoData}
        />

        <div className="content-and-drawer">
          <main className="primary-viewport">
            {activeSurface.kind === 'project' && activeProject ? (
              <ProjectSurfaceComponent
                surfaceId={activeProject.id}
                title={activeProject.name}
                accentColor={activeProject.color}
                description={activeProject.description}
                canEditHeader={true}
                sections={derived.sectionsByProject.get(activeProject.id) ?? []}
                issuesBySection={derived.issuesBySection}
                checklistByIssueId={derived.checklistByIssueId}
                projects={workspace.projects}
                sectionsByProject={derived.sectionsByProject}
                labelsCatalog={workspace.labelsCatalog}
                selectedIssueId={selectedIssueId}
                showIssueIds={workspace.showIssueIds}
                onUpdateHeader={handleUpdateActiveProjectHeader}
                onSelectIssue={actions.selectIssue}
                onToggleComplete={actions.toggleIssueComplete}
                onRenameIssue={handleRenameIssue}
                onToggleChecklistLine={actions.toggleIssueChecklistLine}
                onSubmitTask={handleSubmitTask}
                onMoveIssue={actions.moveIssue}
                onAddSection={actions.addSection}
                onUpdateSection={actions.updateSection}
                onDeleteSection={actions.deleteSection}
              />
            ) : activeSurface.kind === 'inbox' ? (
              <ProjectSurfaceComponent
                surfaceId="inbox"
                title="Inbox"
                accentColor={null}
                description="Fast capture landing zone. Triage quick to-dos or consolidate iterative drafts in Markdown Studio."
                canEditHeader={false}
                sections={derived.sectionsByProject.get('inbox') ?? []}
                issuesBySection={derived.issuesBySection}
                checklistByIssueId={derived.checklistByIssueId}
                projects={workspace.projects}
                sectionsByProject={derived.sectionsByProject}
                labelsCatalog={workspace.labelsCatalog}
                selectedIssueId={selectedIssueId}
                showIssueIds={workspace.showIssueIds}
                onSelectIssue={actions.selectIssue}
                onToggleComplete={actions.toggleIssueComplete}
                onRenameIssue={handleRenameIssue}
                onToggleChecklistLine={actions.toggleIssueChecklistLine}
                onSubmitTask={handleSubmitTask}
                onMoveIssue={actions.moveIssue}
                onAddSection={actions.addSection}
                onUpdateSection={actions.updateSection}
                onDeleteSection={actions.deleteSection}
              />
            ) : activeSurface.kind === 'filters' ? (
              <FiltersAndLabelsSurface
                issues={workspace.issues}
                labelsCatalog={workspace.labelsCatalog}
                checklistByIssueId={derived.checklistByIssueId}
                activeLabel={activeSurface.labelFilter}
                activePriority={activeSurface.priorityFilter}
                selectedIssueId={selectedIssueId}
                showIssueIds={workspace.showIssueIds}
                onChangeFilters={handleChangeFilters}
                onAddLabelToCatalog={handleAddLabelToCatalog}
                onSelectIssue={actions.selectIssue}
                onToggleComplete={actions.toggleIssueComplete}
                onRenameIssue={handleRenameIssue}
                onToggleChecklistLine={actions.toggleIssueChecklistLine}
              />
            ) : (
              <MarkdownStudioSurface
                docs={workspace.docs}
                activeDocId={
                  activeSurface.kind === 'markdown-studio' ? activeSurface.docId : defaultDocId
                }
                projects={workspace.projects}
                onSelectDoc={handleSelectStudioDoc}
                onAddDoc={actions.addDoc}
                onUpdateDoc={actions.updateDoc}
                onDeleteDoc={actions.deleteDoc}
                onPromoteChecklistItems={handlePromoteChecklistItems}
              />
            )}
          </main>

          <IssueDetailDrawer
            issue={derived.selectedIssue}
            checklist={
              derived.selectedIssue
                ? derived.checklistByIssueId.get(derived.selectedIssue.id)
                : undefined
            }
            projects={workspace.projects}
            sectionsByProject={derived.sectionsByProject}
            labelsCatalog={workspace.labelsCatalog}
            onClose={() => actions.selectIssue(null)}
            onUpdateIssue={actions.updateIssue}
            onToggleComplete={actions.toggleIssueComplete}
            onDeleteIssue={actions.deleteIssue}
            onAppendChecklistItem={actions.appendIssueChecklistItem}
          />
        </div>
      </div>

      <QuickCaptureDialog
        open={state.quickCaptureOpen}
        defaultProjectId={defaultCaptureProjectId}
        defaultSectionId={defaultCaptureSectionId}
        projects={workspace.projects}
        sectionsByProject={derived.sectionsByProject}
        labelsCatalog={workspace.labelsCatalog}
        inputRef={meta.quickCaptureInputRef}
        onSubmitTask={handleSubmitTask}
        onClose={actions.closeQuickCapture}
      />

      <SearchDialog
        open={state.searchOpen}
        issues={workspace.issues}
        docs={workspace.docs}
        projectById={derived.projectById}
        onSelectIssue={handleSelectSearchIssue}
        onSelectDoc={handleSelectStudioDoc}
        onClose={actions.closeSearch}
      />

      <ShortcutsHelpDialog open={state.helpOpen} onClose={actions.closeHelp} />
    </div>
  )
}

export default function App() {
  return (
    <TrackerProvider>
      <WorkspaceShell />
    </TrackerProvider>
  )
}
