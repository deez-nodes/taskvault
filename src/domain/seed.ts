import type { WorkspaceState } from './types'

export const INITIAL_WORKSPACE_STATE: WorkspaceState = {
  workspaceName: 'Butter',
  projects: [
    {
      id: 'proj-promptor',
      key: 'PR',
      name: 'Promptor',
      color: '#eab308',
      description: 'Reusable system prompts, evaluation harnesses, and structured Markdown templates.',
      favorite: false,
      order: 0,
    },
    {
      id: 'proj-issuetracker',
      key: 'IT',
      name: 'IssueTracker',
      color: '#2dd4bf',
      description:
        'Many documents exist in the inbox. All the files, being iterative have heavy repetition. Goals - Reduce confusion and clean the workspace. - Create robust documents from stepping through iterative drafts.',
      favorite: false,
      order: 1,
    },
  ],
  sections: [
    // Inbox sections
    {
      id: 'sec-inbox-triage',
      projectId: 'inbox',
      name: 'Incoming',
      subtitle: 'Quick thoughts & iterative drafts waiting for a home',
      collapsed: false,
      order: 0,
    },
    {
      id: 'sec-inbox-docs',
      projectId: 'inbox',
      name: 'Iterative Docs',
      subtitle: 'Notes to consolidate in Markdown Studio',
      collapsed: false,
      order: 1,
    },
    // IssueTracker sections (matches uploaded screenshot!)
    {
      id: 'sec-it-capture',
      projectId: 'proj-issuetracker',
      name: 'Capture',
      subtitle: 'Capture Ideas. Quick Notes',
      collapsed: false,
      order: 0,
    },
    {
      id: 'sec-it-actionable',
      projectId: 'proj-issuetracker',
      name: 'Actionable',
      subtitle: '',
      collapsed: false,
      order: 1,
    },
    // Promptor sections
    {
      id: 'sec-pr-active',
      projectId: 'proj-promptor',
      name: 'Active',
      subtitle: 'Prompt templates & eval runs',
      collapsed: false,
      order: 0,
    },
  ],
  issues: [
    // IssueTracker -> Capture (5 items matching screenshot!)
    {
      id: 'iss-1',
      identifier: 'IT-1',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-capture',
      title: 'Just got lost trying to rename a to do',
      markdown: `## Friction Log

Renaming a task should never bury you in nested menus.

- [x] Double-click any card title to rename right in place
- [x] Click the inline pencil button on hover for 1-click rename
- [x] Edit title + full Markdown body side-by-side in the detail drawer`,
      priority: 2,
      labels: ['capture'],
      dueText: null,
      completed: false,
      order: 0,
      createdAt: '2026-11-26T09:00:00Z',
      updatedAt: '2026-11-27T10:00:00Z',
    },
    {
      id: 'iss-2',
      identifier: 'IT-2',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-capture',
      title: 'pull up a markdown file to edit in warp',
      markdown: `## Built-in Markdown Editor

No external terminal editor required anymore — edit Markdown right inside **Issue Detail** or open **Markdown Studio** (\`M\`) from the sidebar.

\`\`\`markdown
# Workspace Consolidation Plan
- Open local .md files directly from disk
- Live Write / Split / Preview modes
- Promote any checklist item into a tracked issue
\`\`\``,
      priority: 2,
      labels: ['urgent', 'waiting', 'to processing'],
      dueText: null,
      completed: false,
      order: 1,
      createdAt: '2026-11-26T09:15:00Z',
      updatedAt: '2026-11-27T10:05:00Z',
    },
    {
      id: 'iss-3',
      identifier: 'IT-3',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-capture',
      title: 'RAGFLOW CSS',
      markdown: `Audit surface contrast tokens, card spacing, and scrollbar density across dark mode panels.`,
      priority: 1,
      labels: [],
      dueText: null,
      completed: false,
      order: 2,
      createdAt: '2026-11-26T10:00:00Z',
      updatedAt: '2026-11-27T10:10:00Z',
    },
    {
      id: 'iss-4',
      identifier: 'IT-4',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-capture',
      title: 'HEADROOM',
      markdown: `Keep top-level board surfaces calm with generous breathing room and zero visual clutter.`,
      priority: 3,
      labels: [],
      dueText: null,
      completed: false,
      order: 3,
      createdAt: '2026-11-26T11:00:00Z',
      updatedAt: '2026-11-27T10:12:00Z',
    },
    {
      id: 'iss-5',
      identifier: 'IT-5',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-capture',
      title: 'PONYTAIL',
      markdown: `Tie loose threads from iterative inbox notes into one canonical spec document.`,
      priority: 3,
      labels: [],
      dueText: null,
      completed: false,
      order: 4,
      createdAt: '2026-11-26T11:30:00Z',
      updatedAt: '2026-11-27T10:15:00Z',
    },

    // IssueTracker -> Actionable (4 items matching screenshot!)
    {
      id: 'iss-6',
      identifier: 'IT-6',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-actionable',
      title: 'Husky',
      markdown: `Configure fast pre-commit checks so formatting and typechecking stay effortless.`,
      priority: 2,
      labels: [],
      dueText: null,
      completed: false,
      order: 0,
      createdAt: '2026-11-26T12:00:00Z',
      updatedAt: '2026-11-27T10:20:00Z',
    },
    {
      id: 'iss-7',
      identifier: 'IT-7',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-actionable',
      title: 'Copilot vs Codex',
      markdown: `## Agent Comparison Notes

| Capability | Notes | Verdict |
| --- | --- | --- |
| Composition architecture | Compound components vs boolean props | Essential |
| Built-in Markdown editing | Live split view & file import/export | Shipped |`,
      priority: 1,
      labels: [],
      dueText: 'Tuesday',
      completed: false,
      order: 1,
      createdAt: '2026-11-26T12:30:00Z',
      updatedAt: '2026-11-27T10:25:00Z',
    },
    {
      id: 'iss-8',
      identifier: 'IT-8',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-actionable',
      title: 'Code Quality',
      markdown: `## Quality Checklist

- [ ] Pure memoized components across the entire view layer
- [ ] Compound components instead of boolean prop proliferation
- [ ] O(1) Map index lookups for project & section counts
- [ ] Versioned & cached localStorage persistence
- [ ] Zero unsafe innerHTML in Markdown rendering`,
      priority: 2,
      labels: ['learning'],
      dueText: null,
      completed: false,
      order: 2,
      createdAt: '2026-11-26T13:00:00Z',
      updatedAt: '2026-11-27T10:30:00Z',
    },
    {
      id: 'iss-9',
      identifier: 'IT-9',
      projectId: 'proj-issuetracker',
      sectionId: 'sec-it-actionable',
      title: 'Implement a CI/CD pipeline using LangSmith Agent Server and Evaluation - Docs by LangChain',
      titleUrl: 'https://docs.langchain.com/langsmith',
      markdown: `Reference workflow for automated regression evaluation before deployment.\n\n- Review [LangSmith Evaluation Docs](https://docs.langchain.com/langsmith)\n- Wire dataset smoke tests into CI`,
      priority: 4,
      labels: [],
      dueText: null,
      completed: false,
      order: 3,
      createdAt: '2026-11-26T14:00:00Z',
      updatedAt: '2026-11-27T10:35:00Z',
    },

    // Inbox (6 items matching "Inbox 6" in screenshot!)
    {
      id: 'iss-10',
      identifier: 'IN-10',
      projectId: 'inbox',
      sectionId: 'sec-inbox-triage',
      title: 'Deduplicate overlapping onboarding notes in inbox',
      markdown: `Step through draft v1, v2, and v3 in **Markdown Studio** and merge into one clean guide.`,
      priority: 2,
      labels: ['to processing'],
      dueText: 'Today',
      completed: false,
      order: 0,
      createdAt: '2026-11-27T08:00:00Z',
      updatedAt: '2026-11-27T08:00:00Z',
    },
    {
      id: 'iss-11',
      identifier: 'IN-11',
      projectId: 'inbox',
      sectionId: 'sec-inbox-triage',
      title: 'Bookmark keyboard shortcut Q for instant task capture',
      markdown: `Press \`Q\` anywhere outside an input to capture an idea before it slips away.`,
      priority: 3,
      labels: ['capture'],
      dueText: null,
      completed: false,
      order: 1,
      createdAt: '2026-11-27T08:15:00Z',
      updatedAt: '2026-11-27T08:15:00Z',
    },
    {
      id: 'iss-12',
      identifier: 'IN-12',
      projectId: 'inbox',
      sectionId: 'sec-inbox-triage',
      title: 'Try importing a local .md note into Markdown Studio',
      markdown: `Use **Open .md** in Markdown Studio to pull in any file from disk, edit in Split view, and download back out.`,
      priority: 4,
      labels: ['learning'],
      dueText: null,
      completed: false,
      order: 2,
      createdAt: '2026-11-27T08:30:00Z',
      updatedAt: '2026-11-27T08:30:00Z',
    },
    {
      id: 'iss-13',
      identifier: 'IN-13',
      projectId: 'inbox',
      sectionId: 'sec-inbox-docs',
      title: 'Draft v1: Architecture boundaries & pure view components',
      markdown: `## Draft Notes\n\n- Keep state providers separate from pure view components\n- Prefer explicit variants over boolean flags`,
      priority: 2,
      labels: ['waiting'],
      dueText: null,
      completed: false,
      order: 0,
      createdAt: '2026-11-27T09:00:00Z',
      updatedAt: '2026-11-27T09:00:00Z',
    },
    {
      id: 'iss-14',
      identifier: 'IN-14',
      projectId: 'inbox',
      sectionId: 'sec-inbox-docs',
      title: 'Draft v2: Workspace cleanup rubric',
      markdown: `Archive superseded drafts once merged into canonical Markdown Studio docs.`,
      priority: 3,
      labels: ['to processing'],
      dueText: null,
      completed: false,
      order: 1,
      createdAt: '2026-11-27T09:10:00Z',
      updatedAt: '2026-11-27T09:10:00Z',
    },
    {
      id: 'iss-15',
      identifier: 'IN-15',
      projectId: 'inbox',
      sectionId: 'sec-inbox-docs',
      title: 'Check evening grocery & hardware errands',
      markdown: `- [ ] Espresso beans\n- [ ] USB-C braided cable`,
      priority: 4,
      labels: ['capture'],
      dueText: 'Tomorrow',
      completed: false,
      order: 2,
      createdAt: '2026-11-27T09:20:00Z',
      updatedAt: '2026-11-27T09:20:00Z',
    },

    // Promptor (1 item matching "# Promptor 1" in screenshot!)
    {
      id: 'iss-16',
      identifier: 'PR-16',
      projectId: 'proj-promptor',
      sectionId: 'sec-pr-active',
      title: 'Consolidate system prompt blocks into composable Markdown modules',
      markdown: `## Promptor Modularization\n\n- [ ] Extract role & constraints header\n- [ ] Add evaluation rubric table\n- [ ] Export clean \`.md\` bundle`,
      priority: 2,
      labels: ['learning'],
      dueText: 'Friday',
      completed: false,
      order: 0,
      createdAt: '2026-11-26T16:00:00Z',
      updatedAt: '2026-11-27T09:30:00Z',
    },
  ],
  docs: [
    {
      id: 'doc-inbox-consolidation',
      title: 'Inbox Consolidation & Workspace Spec',
      fileName: 'workspace-consolidation.md',
      linkedProjectId: 'proj-issuetracker',
      updatedAt: '2026-11-27T12:45:00Z',
      content: `# Workspace Consolidation Spec

> Stepping through iterative inbox drafts to produce crisp, zero-repetition documentation.

## Core Goals

- Reduce confusion and clean the workspace without losing quick-capture speed.
- Function effortlessly as **both** a personal to-do list and a structured issue tracker.
- Edit Markdown natively in **Write**, **Split**, or **Preview** mode — no context-switching out to external editors.

## Actionable Next Steps

- [ ] Triage duplicate drafts in Inbox
- [ ] Promote concrete tasks directly to IssueTracker sections
- [ ] Export finalized specs as standalone \`.md\` files

## Surface Mapping

| Surface | Purpose | Shortcut |
| --- | --- | --- |
| Quick Capture | Log a task in < 2 seconds from anywhere | \`Q\` |
| Board / List | Triage Capture -> Actionable columns | \`V\` |
| Markdown Studio | CodeMirror 6 live Markdown editor & file \`.md\` I/O | \`M\` |
| Search | Instant fuzzy jump across issues & docs | \`/\` |
`,
    },
    {
      id: 'doc-scratchpad',
      title: 'Daily Scratchpad & Quick Notes',
      fileName: 'scratchpad.md',
      linkedProjectId: null,
      updatedAt: '2026-11-27T12:50:00Z',
      content: `# Quick Scratchpad

Jot rough thoughts here in plain Markdown. Any \`- [ ]\` checklist line below can be turned into a tracked issue in **one click**!

- [ ] Review RAGFLOW CSS spacing tokens
- [ ] Compare Copilot vs Codex evaluation benchmarks
- [ ] Clean up iterative prompt notes
`,
    },
  ],
  labelsCatalog: ['capture', 'urgent', 'waiting', 'to processing', 'learning'],
  nextIssueNumber: 17,
  showCompleted: false,
  showIssueIds: false,
  displayLayout: 'board',
}
