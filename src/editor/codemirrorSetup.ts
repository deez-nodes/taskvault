import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { markdown, markdownKeymap } from '@codemirror/lang-markdown'
import { HighlightStyle, syntaxHighlighting, syntaxTree } from '@codemirror/language'
import { Compartment, EditorState, RangeSetBuilder, type Extension } from '@codemirror/state'
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
  WidgetType,
  drawSelection,
  highlightActiveLine,
  keymap,
  placeholder,
} from '@codemirror/view'
import { tags } from '@lezer/highlight'

export type CodeMirrorViewMode = 'live' | 'source' | 'read'

export type FormatSnippetKind =
  | 'heading'
  | 'bold'
  | 'italic'
  | 'strike'
  | 'code'
  | 'codeblock'
  | 'checklist'
  | 'quote'
  | 'link'
  | 'table'

class TaskCheckboxWidget extends WidgetType {
  readonly checked: boolean
  readonly pos: number

  constructor(checked: boolean, pos: number) {
    super()
    this.checked = checked
    this.pos = pos
  }

  override eq(other: TaskCheckboxWidget): boolean {
    return other.checked === this.checked && other.pos === this.pos
  }

  override toDOM(view: EditorView): HTMLElement {
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.className = 'cm-task-checkbox'
    input.checked = this.checked
    input.setAttribute('aria-label', this.checked ? 'Mark step incomplete' : 'Mark step complete')
    input.addEventListener('mousedown', (event) => {
      event.preventDefault()
      const slice = view.state.doc.sliceString(this.pos, this.pos + 3)
      if (slice === '[ ]' || slice === '[x]' || slice === '[X]') {
        const replacement = this.checked ? '[ ]' : '[x]'
        view.dispatch({
          changes: { from: this.pos, to: this.pos + 3, insert: replacement },
        })
      }
    })
    return input
  }

  override ignoreEvent(): boolean {
    return true
  }
}

const hiddenMarkDecoration = Decoration.replace({})
const checkedTaskLineDecoration = Decoration.line({ class: 'cm-task-checked-line' })

function buildLiveMarkdownDecorations(view: EditorView, hideSyntaxOnInactiveLines: boolean, hideAllSyntax: boolean): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>()
  const { state } = view
  const cursorLine = state.doc.lineAt(state.selection.main.head).number

  for (const { from, to } of view.visibleRanges) {
    syntaxTree(state).iterate({
      from,
      to,
      enter: (node) => {
        const line = state.doc.lineAt(node.from)
        const isCursorOnLine =
          !hideAllSyntax &&
          (line.number === cursorLine ||
            (state.selection.main.from <= line.to && state.selection.main.to >= line.from))

        if (node.name === 'TaskMarker') {
          const raw = state.doc.sliceString(node.from, node.to)
          const checked = raw.toLowerCase() === '[x]'
          if (checked) {
            // Line decoration must be added in document order before inline ranges on that line;
            // instead of out-of-order line decoration, style the widget and text cleanly.
          }
          if (!isCursorOnLine && (hideSyntaxOnInactiveLines || hideAllSyntax)) {
            builder.add(
              node.from,
              node.to,
              Decoration.replace({
                widget: new TaskCheckboxWidget(checked, node.from),
              })
            )
          }
          return
        }

        if (!hideSyntaxOnInactiveLines && !hideAllSyntax) return
        if (isCursorOnLine) return

        if (
          node.name === 'HeaderMark' ||
          node.name === 'EmphasisMark' ||
          node.name === 'StrikethroughMark' ||
          node.name === 'CodeMark'
        ) {
          // For HeaderMark ("##"), hide trailing single space as well if present
          let end = node.to
          if (node.name === 'HeaderMark' && state.doc.sliceString(end, end + 1) === ' ') {
            end += 1
          }
          if (end > node.from) {
            builder.add(node.from, end, hiddenMarkDecoration)
          }
        }
      },
    })
  }

  return builder.finish()
}

function createLiveMarkdownPlugin(mode: CodeMirrorViewMode): Extension {
  if (mode === 'source') return []
  const hideAll = mode === 'read'

  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet
      constructor(view: EditorView) {
        this.decorations = buildLiveMarkdownDecorations(view, true, hideAll)
      }
      update(update: ViewUpdate) {
        if (update.docChanged || update.viewportChanged || update.selectionSet) {
          this.decorations = buildLiveMarkdownDecorations(update.view, true, hideAll)
        }
      }
    },
    {
      decorations: (instance) => instance.decorations,
    }
  )
}

export const butterMarkdownHighlight = HighlightStyle.define([
  { tag: tags.heading1, fontSize: '1.42em', fontWeight: '700', color: '#f5f5f5' },
  { tag: tags.heading2, fontSize: '1.2em', fontWeight: '650', color: '#efefef' },
  { tag: tags.heading3, fontSize: '1.06em', fontWeight: '600', color: '#e5e5e5' },
  { tag: tags.heading4, fontWeight: '600', color: '#d4d4d4' },
  { tag: tags.strong, fontWeight: '650', color: '#fafafa' },
  { tag: tags.emphasis, fontStyle: 'italic', color: '#e4e4e7' },
  { tag: tags.strikethrough, textDecoration: 'line-through', color: '#71717a' },
  {
    tag: tags.monospace,
    fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
    fontSize: '0.9em',
    color: '#fca5a5',
  },
  { tag: tags.link, color: '#2dd4bf', textDecoration: 'underline' },
  { tag: tags.url, color: '#5eead4' },
  { tag: tags.quote, color: '#a1a1aa', fontStyle: 'italic' },
  { tag: tags.processingInstruction, color: '#6b7280' },
  { tag: tags.meta, color: '#71717a' },
])

export const butterEditorTheme = EditorView.theme(
  {
    '&': {
      color: '#e6e6e6',
      backgroundColor: 'transparent',
      fontSize: '14px',
      lineHeight: '1.65',
      fontFamily:
        'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
    '.cm-content': {
      padding: '12px 2px 28px 2px',
      caretColor: '#de4c4a',
      minHeight: '160px',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-line': {
      padding: '1px 4px',
      borderRadius: '4px',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(255, 255, 255, 0.025)',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(222, 76, 74, 0.28) !important',
    },
    '.cm-cursor': {
      borderLeftColor: '#de4c4a',
      borderLeftWidth: '2px',
    },
    '.cm-placeholder': {
      color: '#6b6b6b',
      fontStyle: 'normal',
    },
    '.cm-scroller': {
      overflow: 'auto',
      fontFamily: 'inherit',
    },
  },
  { dark: true }
)

export interface ConfiguredCodeMirror {
  readonly extensions: Extension[]
  readonly modeCompartment: Compartment
  readonly placeholderCompartment: Compartment
  readonly getModeExtension: (mode: CodeMirrorViewMode) => Extension
  readonly getPlaceholderExtension: (text: string) => Extension
}

export function createMarkdownEditorConfig(
  initialMode: CodeMirrorViewMode,
  placeholderText: string,
  onDocChange: (nextValue: string) => void,
  onModEnter?: () => void
): ConfiguredCodeMirror {
  const modeCompartment = new Compartment()
  const placeholderCompartment = new Compartment()

  const getModeExtension = (mode: CodeMirrorViewMode): Extension => [
    EditorState.readOnly.of(mode === 'read'),
    EditorView.editable.of(mode !== 'read'),
    mode === 'read' ? [] : highlightActiveLine(),
    createLiveMarkdownPlugin(mode),
  ]

  const getPlaceholderExtension = (text: string): Extension =>
    text ? placeholder(text) : []

  const customShortcuts = keymap.of([
    {
      key: 'Mod-b',
      run: (view) => {
        runFormatCommand(view, 'bold')
        return true
      },
    },
    {
      key: 'Mod-i',
      run: (view) => {
        runFormatCommand(view, 'italic')
        return true
      },
    },
    {
      key: 'Mod-k',
      run: (view) => {
        runFormatCommand(view, 'link')
        return true
      },
    },
    {
      key: 'Mod-Shift-c',
      run: (view) => {
        runFormatCommand(view, 'checklist')
        return true
      },
    },
    ...(onModEnter
      ? [
          {
            key: 'Mod-Enter',
            run: () => {
              onModEnter()
              return true
            },
          },
        ]
      : []),
  ])

  const extensions: Extension[] = [
    history(),
    drawSelection(),
    EditorView.lineWrapping,
    markdown(),
    syntaxHighlighting(butterMarkdownHighlight),
    butterEditorTheme,
    customShortcuts,
    keymap.of([...markdownKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
    modeCompartment.of(getModeExtension(initialMode)),
    placeholderCompartment.of(getPlaceholderExtension(placeholderText)),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onDocChange(update.state.doc.toString())
      }
    }),
  ]

  // Keep unused-export lint satisfied if line decoration is referenced in extensions later
  void checkedTaskLineDecoration

  return {
    extensions,
    modeCompartment,
    placeholderCompartment,
    getModeExtension,
    getPlaceholderExtension,
  }
}

export function runFormatCommand(view: EditorView, kind: FormatSnippetKind): void {
  const { from, to } = view.state.selection.main
  const selected = view.state.doc.sliceString(from, to)

  const wrapInline = (marker: string, fallback: string) => {
    const content = selected || fallback
    const insert = `${marker}${content}${marker}`
    view.dispatch({
      changes: { from, to, insert },
      selection: {
        anchor: from + marker.length,
        head: from + marker.length + content.length,
      },
    })
    view.focus()
  }

  const prefixLine = (prefix: string, fallback: string) => {
    const line = view.state.doc.lineAt(from)
    if (selected) {
      const transformed = selected
        .split('\n')
        .map((l) => `${prefix}${l}`)
        .join('\n')
      view.dispatch({
        changes: { from, to, insert: transformed },
        selection: { anchor: from, head: from + transformed.length },
      })
    } else if (line.text.trim().length === 0) {
      const insert = `${prefix}${fallback}`
      view.dispatch({
        changes: { from: line.from, to: line.to, insert },
        selection: { anchor: line.from + prefix.length, head: line.from + insert.length },
      })
    } else {
      const insert = `\n${prefix}${fallback}`
      view.dispatch({
        changes: { from: line.to, to: line.to, insert },
        selection: {
          anchor: line.to + 1 + prefix.length,
          head: line.to + insert.length,
        },
      })
    }
    view.focus()
  }

  switch (kind) {
    case 'bold':
      wrapInline('**', 'bold')
      break
    case 'italic':
      wrapInline('*', 'italic')
      break
    case 'strike':
      wrapInline('~~', 'struck')
      break
    case 'code':
      wrapInline('`', 'code')
      break
    case 'heading':
      prefixLine('## ', 'Heading')
      break
    case 'checklist':
      prefixLine('- [ ] ', 'To-do item')
      break
    case 'quote':
      prefixLine('> ', 'Callout note')
      break
    case 'link': {
      const label = selected || 'link text'
      const insert = `[${label}](https://)`
      const urlStart = from + label.length + 3
      view.dispatch({
        changes: { from, to, insert },
        selection: { anchor: urlStart, head: urlStart + 8 },
      })
      view.focus()
      break
    }
    case 'codeblock': {
      const body = selected || '// snippet'
      const needsLeadingNewline = from > 0 && view.state.doc.sliceString(from - 1, from) !== '\n'
      const lead = needsLeadingNewline ? '\n' : ''
      const insert = `${lead}\`\`\`ts\n${body}\n\`\`\`\n`
      const start = from + lead.length + 6
      view.dispatch({
        changes: { from, to, insert },
        selection: { anchor: start, head: start + body.length },
      })
      view.focus()
      break
    }
    case 'table': {
      const needsLeadingNewline = from > 0 && view.state.doc.sliceString(from - 1, from) !== '\n'
      const lead = needsLeadingNewline ? '\n\n' : ''
      const insert = `${lead}| Topic | Owner | Status |\n| --- | --- | --- |\n| Item | @me | Open |\n`
      view.dispatch({
        changes: { from, to, insert },
        selection: { anchor: from + insert.length },
      })
      view.focus()
      break
    }
  }
}
