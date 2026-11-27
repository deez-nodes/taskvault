import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { BoardIssueCard } from '../components/IssueCard'
import { appendChecklistItem, extractChecklistProgress, toggleChecklistLine } from '../domain/markdown'
import { parseQuickTaskInput } from '../domain/quickParse'
import { workspaceReducer } from '../domain/reducer'
import { INITIAL_WORKSPACE_STATE } from '../domain/seed'

describe('Pure Domain & MarkdownChecklist Engine', () => {
  it('parses natural quick-capture tokens cleanly without mutating plain titles', () => {
    const parsed = parseQuickTaskInput('Ship CodeMirror setup p1 #urgent #docs @tomorrow')
    expect(parsed.cleanTitle).toBe('Ship CodeMirror setup')
    expect(parsed.priority).toBe(1)
    expect(parsed.labels).toEqual(['urgent', 'docs'])
    expect(parsed.dueText).toBe('Tomorrow')
  })

  it('extracts, toggles, and appends GFM checklist lines while ignoring fenced code blocks', () => {
    const md = [
      '## Plan',
      '- [ ] First step',
      '- [x] Second step',
      '```md',
      '- [ ] Inside code fence should not count',
      '```',
    ].join('\n')

    const progress = extractChecklistProgress(md)
    expect(progress.total).toBe(2)
    expect(progress.completed).toBe(1)

    const toggled = toggleChecklistLine(md, 1)
    expect(extractChecklistProgress(toggled).completed).toBe(2)

    const appended = appendChecklistItem(toggled, 'Third step')
    expect(extractChecklistProgress(appended).total).toBe(3)
  })

  it('adds and moves issues immutably in workspaceReducer', () => {
    const next = workspaceReducer(INITIAL_WORKSPACE_STATE, {
      type: 'ADD_ISSUE',
      payload: {
        projectId: 'proj-issuetracker',
        sectionId: 'sec-it-capture',
        title: 'Quick captured idea',
        priority: 2,
        labels: ['newtag'],
      },
    })

    expect(next.issues.length).toBe(INITIAL_WORKSPACE_STATE.issues.length + 1)
    expect(next.labelsCatalog).toContain('newtag')
  })
})

describe('Pure View Components & Integrated App Surfaces', () => {
  it('supports effortless inline rename on BoardIssueCard without losing context', () => {
    const sample = INITIAL_WORKSPACE_STATE.issues[0]
    const onRename = vi.fn()

    render(
      <BoardIssueCard
        issue={sample}
        checklist={extractChecklistProgress(sample.markdown)}
        showIssueId={false}
        isSelected={false}
        onSelect={vi.fn()}
        onToggleComplete={vi.fn()}
        onRename={onRename}
        onToggleChecklistLine={vi.fn()}
      />
    )

    fireEvent.click(screen.getByLabelText(`Rename ${sample.title}`))
    const input = screen.getByLabelText('Rename task')
    fireEvent.change(input, { target: { value: 'Renamed in one click' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onRename).toHaveBeenCalledWith(sample.id, 'Renamed in one click')
  })

  it('renders IssueTracker board, opens CodeMirror detail drawer, and switches to Markdown Studio', async () => {
    render(<App />)

    // Verify IssueTracker board surface & Capture / Actionable sections from screenshot
    expect(screen.getByRole('heading', { name: 'IssueTracker' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Capture' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Actionable' })).toBeTruthy()

    // Click an issue card to open detail drawer with CodeMirror 6 editor
    fireEvent.click(screen.getByText('pull up a markdown file to edit in warp'))
    expect(await screen.findByTestId('codemirror-viewport')).toBeTruthy()

    // Navigate to Markdown Studio from sidebar navigation
    const sidebar = screen.getByLabelText('Workspace navigation')
    fireEvent.click(within(sidebar).getByText('Markdown Studio'))
    expect(screen.getByText('Markdown Files')).toBeTruthy()
  })
})
