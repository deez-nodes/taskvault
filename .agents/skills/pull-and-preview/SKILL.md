---
name: pull-and-preview
description: >-
  Clones a GitHub repository using an Obsidian-style {{project_name}} placeholder,
  detects whether the repository is a single app or contains multiple subprojects,
  installs dependencies from existing lockfiles without modifying source code, and
  starts live browser previews for each runnable product individually. Use when asked
  to pull, clone, spin up, or preview a GitHub project or multi-project repository.
---

# Pull and Preview (`{{project_name}}`)

Target Repository: [{{project_name}}](https://github.com/deez-nodes/{{project_name}})

## Guardrails

- **Read-only source**: Do **not** edit, format, refactor, or add tracked files. Do **not** upgrade dependencies.
- **Clean tree invariant**: `git status --porcelain` must remain empty after setup and preview.

## Workflow

### 1. Clone and Enter Project

```bash
git clone https://github.com/deez-nodes/{{project_name}}.git
cd {{project_name}}
```

If `{{project_name}}` already exists locally, run `cd {{project_name}} && git pull --ff-only` instead of re-cloning.

### 2. Detect Project Topology (Single App vs. Subprojects)

Before installing or starting anything, scan the repository root and subdirectories (up to 2 levels deep, excluding `.git`, `node_modules`, `dist`, `build`, `.next`, `.agents`) for project manifests (`package.json`, `pnpm-workspace.yaml`, `pyproject.toml`, `Cargo.toml`, `go.mod`):

- **Single-project repo**: A single runnable manifest at `./{{project_name}}`.
- **Workspace monorepo**: Root `pnpm-workspace.yaml` or root `package.json` `workspaces` field managing `apps/*` or `packages/*`, where multiple runnable products exist.
- **Independent subprojects repo**: Multiple standalone subdirectories (each with its own lockfile and `package.json` / manifest, and no shared root workspace). List every runnable product directory before proceeding.

### 3. Install Dependencies Per Topology

Match the package manager strictly to each target's lockfile (fallback to `npm install` only if `pnpm`/`yarn`/`bun` is unavailable in the environment):

| Lockfile Present | Command |
| :--- | :--- |
| `pnpm-lock.yaml` | `pnpm install` |
| `package-lock.json` | `npm install` |
| `yarn.lock` | `yarn install` |
| `bun.lock` / `bun.lockb` | `bun install` |

- **Single-project or workspace monorepo**: Run the install command once at `./{{project_name}}`.
- **Independent subprojects**: `cd` into **each** runnable subproject folder individually and run its matching install command before returning to root.

### 4. Start and Preview Each Product Individually

Inspect each runnable product's `package.json` `scripts` (`dev`, `start`, or `preview`):

- **Single product**:
  - Local desktop environment: run `<pm> run dev -- --open` (or `<pm> run dev` if the script does not accept `--open`).
  - Cloud / container / remote preview environment: bind all interfaces (e.g., `npx vite --host` or `<pm> run dev -- --host`).
- **Multiple products / subprojects**:
  - Start **each runnable product individually** from its own subproject directory (not a blind root command that skips sibling apps).
  - Assign distinct ports (`5173`, `5174`, `5175`, or `PORT=<n>`) so subprojects never collide, or launch and verify them one by one if the host environment only exposes a single preview port at a time.

### 5. Validation & Preview Summary

1. Confirm each started server is listening and returns `HTTP 200` (or open it in the built-in browser preview).
2. Confirm `git status --porcelain` shows zero modified tracked files.
3. Report back concisely for each product in `{{project_name}}`:
   - **Product / Subproject path**
   - **Live Preview URL**
   - **Surfaces & keyboard shortcuts** available to try immediately—then wait for user instructions without changing any code.
