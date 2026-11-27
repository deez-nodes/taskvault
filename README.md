# Butter — Issue Tracker, To-Do List & CodeMirror 6 Markdown Workspace

A fast, zero-bloat local issue tracker and to-do app with built-in **CodeMirror 6** Markdown editing, structured with **pure memoized view components** and **React 19 compound composition patterns**.

## Highlights

- **Simple To-Do + Full Issue Tracker**: Kanban Board (`Capture`, `Actionable`, custom sections) and single-column `To-Do List` view, `P1–P4` priorities, `#labels`, due dates, drag-and-drop, and `Q` global Quick Capture.
- **Effortless Inline Rename**: Double-click any task title or click `✎` to rename right in place without getting lost in menus.
- **Configured CodeMirror 6 Markdown Engine**: Live hybrid syntax highlighting (hides Markdown markers on inactive lines with interactive `[ ]` checkboxes, reveals raw Markdown on the active cursor line), `Source`, and `Read` modes — both inside every issue drawer and in the dedicated **Markdown Studio** (with `.md` import/export and 1-click checklist-to-board promotion).
- **Pure View Layer & Composition Architecture**:
  - `vercel-composition-patterns`: Generic `{ state, actions, meta }` providers (`TrackerProvider`, `MarkdownSurface`, `TaskComposer`), explicit variants (`BoardIssueCard` / `ListIssueRow`, `InlineSectionComposer` / `QuickCaptureComposer`, `IssueMarkdownEditor` / `StudioMarkdownEditor`), React 19 `use(Context)`.
  - `vercel-react-best-practices`: `memo(...)` pure view components, hoisted static SVG icons (zero barrel imports), `Map` index lookups, `useDeferredValue` search, versioned + `Map`-cached `localStorage`.

## Commands

```bash
pnpm dev      # Start dev server
pnpm build    # Typecheck + production bundle
pnpm test     # Run Vitest unit & component suite
```
