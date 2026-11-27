import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import {
  createContext,
  memo,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { extractChecklistProgress } from '../domain/markdown'
import {
  createMarkdownEditorConfig,
  runFormatCommand,
  type CodeMirrorViewMode,
  type ConfiguredCodeMirror,
  type FormatSnippetKind,
} from '../editor/codemirrorSetup'

// Compound Component Context following vercel-composition-patterns (state-context-interface)
interface MarkdownSurfaceState {
  readonly value: string
  readonly mode: CodeMirrorViewMode
}

interface MarkdownSurfaceActions {
  readonly onChange: (nextValue: string) => void
  readonly setMode: (mode: CodeMirrorViewMode) => void
  readonly format: (kind: FormatSnippetKind) => void
}

interface MarkdownSurfaceMeta {
  readonly editorViewRef: React.RefObject<EditorView | null>
  readonly placeholder: string
  readonly documentKey: string
  readonly onModEnter?: () => void
}

interface MarkdownSurfaceContextValue {
  readonly state: MarkdownSurfaceState
  readonly actions: MarkdownSurfaceActions
  readonly meta: MarkdownSurfaceMeta
}

const MarkdownSurfaceContext = createContext<MarkdownSurfaceContextValue | null>(null)

function useMarkdownSurface(): MarkdownSurfaceContextValue {
  const ctx = use(MarkdownSurfaceContext)
  if (!ctx) {
    throw new Error('MarkdownSurface subcomponents must be rendered inside MarkdownSurface.Provider')
  }
  return ctx
}

const MarkdownSurfaceProvider = memo(function MarkdownSurfaceProvider({
  value,
  onChange,
  placeholder = 'Write in Markdown... Use - [ ] for tasks, ## for headings, Ctrl+B for bold',
  documentKey,
  initialMode = 'live',
  onModEnter,
  children,
}: {
  readonly value: string
  readonly onChange: (nextValue: string) => void
  readonly placeholder?: string
  readonly documentKey: string
  readonly initialMode?: CodeMirrorViewMode
  readonly onModEnter?: () => void
  readonly children: ReactNode
}) {
  const [mode, setMode] = useState<CodeMirrorViewMode>(initialMode)
  const editorViewRef = useRef<EditorView | null>(null)

  const format = useCallback((kind: FormatSnippetKind) => {
    if (editorViewRef.current) {
      runFormatCommand(editorViewRef.current, kind)
    }
  }, [])

  const contextValue = useMemo<MarkdownSurfaceContextValue>(
    () => ({
      state: { value, mode },
      actions: { onChange, setMode, format },
      meta: { editorViewRef, placeholder, documentKey, onModEnter },
    }),
    [value, mode, onChange, format, placeholder, documentKey, onModEnter]
  )

  return <MarkdownSurfaceContext value={contextValue}>{children}</MarkdownSurfaceContext>
})

const MarkdownSurfaceFrame = memo(function MarkdownSurfaceFrame({
  className = '',
  children,
}: {
  readonly className?: string
  readonly children: ReactNode
}) {
  return <div className={`md-surface ${className}`.trim()}>{children}</div>
})

const TOOLBAR_ITEMS: readonly { readonly kind: FormatSnippetKind; readonly label: string; readonly title: string }[] = [
  { kind: 'heading', label: 'H2', title: 'Heading' },
  { kind: 'bold', label: 'B', title: 'Bold (Ctrl+B)' },
  { kind: 'italic', label: 'I', title: 'Italic (Ctrl+I)' },
  { kind: 'strike', label: 'S', title: 'Strikethrough' },
  { kind: 'checklist', label: '☑ Task', title: 'Checklist item (Ctrl+Shift+C)' },
  { kind: 'code', label: '`code`', title: 'Inline code' },
  { kind: 'codeblock', label: '```', title: 'Code block' },
  { kind: 'quote', label: '❝', title: 'Quote' },
  { kind: 'link', label: 'Link', title: 'Insert link (Ctrl+K)' },
  { kind: 'table', label: 'Table', title: 'Insert GFM table' },
]

const MarkdownSurfaceToolbar = memo(function MarkdownSurfaceToolbar({
  children,
}: {
  readonly children?: ReactNode
}) {
  const { state, actions } = useMarkdownSurface()
  const isReadOnly = state.mode === 'read'

  return (
    <div className="md-toolbar" role="toolbar" aria-label="Markdown formatting">
      <div className="md-toolbar__formats">
        {TOOLBAR_ITEMS.map((item) => (
          <button
            key={item.kind}
            type="button"
            className="md-tool-btn"
            title={item.title}
            disabled={isReadOnly}
            onClick={() => actions.format(item.kind)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="md-toolbar__right">
        {children}
        <div className="md-mode-segmented" role="tablist" aria-label="Editor view mode">
          {(
            [
              { id: 'live', label: 'Live' },
              { id: 'source', label: 'Source' },
              { id: 'read', label: 'Read' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={state.mode === tab.id}
              className={
                state.mode === tab.id ? 'md-mode-btn md-mode-btn--active' : 'md-mode-btn'
              }
              onClick={() => actions.setMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
})

const MarkdownSurfaceViewport = memo(function MarkdownSurfaceViewport({
  minHeight = 200,
}: {
  readonly minHeight?: number
}) {
  const { state, actions, meta } = useMarkdownSurface()
  const hostRef = useRef<HTMLDivElement | null>(null)
  const configRef = useRef<ConfiguredCodeMirror | null>(null)

  const latestCallbacksRef = useRef({
    onChange: actions.onChange,
    onModEnter: meta.onModEnter,
  })
  latestCallbacksRef.current = {
    onChange: actions.onChange,
    onModEnter: meta.onModEnter,
  }

  // Mount CodeMirror 6 instance once per documentKey
  useEffect(() => {
    const parent = hostRef.current
    if (!parent) return

    const cfg = createMarkdownEditorConfig(
      state.mode,
      meta.placeholder,
      (nextDoc) => latestCallbacksRef.current.onChange(nextDoc),
      () => latestCallbacksRef.current.onModEnter?.()
    )
    configRef.current = cfg

    const startState = EditorState.create({
      doc: state.value,
      extensions: cfg.extensions,
    })

    const view = new EditorView({
      state: startState,
      parent,
    })

    meta.editorViewRef.current = view

    return () => {
      meta.editorViewRef.current = null
      configRef.current = null
      view.destroy()
    }
    // Intentionally recreate cleanly only when switching target documentKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.documentKey])

  // Sync external updates (e.g., checklist toggled from card or external .md import) without cursor jump
  useEffect(() => {
    const view = meta.editorViewRef.current
    if (!view) return
    const currentText = view.state.doc.toString()
    if (currentText !== state.value) {
      view.dispatch({
        changes: { from: 0, to: currentText.length, insert: state.value },
      })
    }
  }, [state.value, meta.editorViewRef])

  // Reconfigure mode compartment without rebuilding state
  useEffect(() => {
    const view = meta.editorViewRef.current
    const cfg = configRef.current
    if (!view || !cfg) return
    view.dispatch({
      effects: cfg.modeCompartment.reconfigure(cfg.getModeExtension(state.mode)),
    })
  }, [state.mode, meta.editorViewRef])

  // Reconfigure placeholder compartment if changed
  useEffect(() => {
    const view = meta.editorViewRef.current
    const cfg = configRef.current
    if (!view || !cfg) return
    view.dispatch({
      effects: cfg.placeholderCompartment.reconfigure(
        cfg.getPlaceholderExtension(meta.placeholder)
      ),
    })
  }, [meta.placeholder, meta.editorViewRef])

  return (
    <div
      ref={hostRef}
      className="md-viewport"
      style={{ minHeight: `${minHeight}px` }}
      data-testid="codemirror-viewport"
    />
  )
})

const MarkdownSurfaceStatusBar = memo(function MarkdownSurfaceStatusBar({
  children,
}: {
  readonly children?: ReactNode
}) {
  const { state } = useMarkdownSurface()
  const stats = useMemo(() => {
    const trimmed = state.value.trim()
    const words = trimmed ? trimmed.split(/\s+/).length : 0
    const lines = state.value ? state.value.split('\n').length : 1
    const checklist = extractChecklistProgress(state.value)
    return { words, lines, checklist }
  }, [state.value])

  return (
    <div className="md-statusbar">
      <div className="md-statusbar__metrics">
        <span>{stats.words} words</span>
        <span>·</span>
        <span>{stats.lines} lines</span>
        {stats.checklist.total > 0 ? (
          <>
            <span>·</span>
            <span className="md-statusbar__tasks">
              {stats.checklist.completed}/{stats.checklist.total} checklist steps
            </span>
          </>
        ) : null}
      </div>
      <div className="md-statusbar__extra">{children}</div>
    </div>
  )
})

export const MarkdownSurface = {
  Provider: MarkdownSurfaceProvider,
  Frame: MarkdownSurfaceFrame,
  Toolbar: MarkdownSurfaceToolbar,
  Viewport: MarkdownSurfaceViewport,
  StatusBar: MarkdownSurfaceStatusBar,
}

// Explicit Variant 1: Issue Detail Markdown Editor (patterns-explicit-variants)
export const IssueMarkdownEditor = memo(function IssueMarkdownEditor({
  issueId,
  markdown,
  onChange,
}: {
  readonly issueId: string
  readonly markdown: string
  readonly onChange: (nextMarkdown: string) => void
}) {
  return (
    <MarkdownSurface.Provider
      documentKey={`issue-${issueId}`}
      value={markdown}
      onChange={onChange}
      placeholder="Add Markdown specs, code blocks, links, or - [ ] subtasks..."
    >
      <MarkdownSurface.Frame className="md-surface--issue">
        <MarkdownSurface.Toolbar />
        <MarkdownSurface.Viewport minHeight={220} />
        <MarkdownSurface.StatusBar>
          <span className="md-hint">CodeMirror 6 · Enter continues lists</span>
        </MarkdownSurface.StatusBar>
      </MarkdownSurface.Frame>
    </MarkdownSurface.Provider>
  )
})

// Explicit Variant 2: Full-Screen Markdown Studio Editor
export const StudioMarkdownEditor = memo(function StudioMarkdownEditor({
  docId,
  content,
  onChange,
  toolbarActions,
  footerHint,
}: {
  readonly docId: string
  readonly content: string
  readonly onChange: (nextContent: string) => void
  readonly toolbarActions?: ReactNode
  readonly footerHint?: ReactNode
}) {
  return (
    <MarkdownSurface.Provider
      documentKey={`doc-${docId}`}
      value={content}
      onChange={onChange}
      placeholder="# Document Title&#10;&#10;Write Markdown notes, paste iterative drafts, or use - [ ] to build actionable task lists..."
    >
      <MarkdownSurface.Frame className="md-surface--studio">
        <MarkdownSurface.Toolbar>{toolbarActions}</MarkdownSurface.Toolbar>
        <MarkdownSurface.Viewport minHeight={440} />
        <MarkdownSurface.StatusBar>{footerHint}</MarkdownSurface.StatusBar>
      </MarkdownSurface.Frame>
    </MarkdownSurface.Provider>
  )
})
