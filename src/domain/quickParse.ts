import type { Priority } from './types'

const PRIORITY_TOKEN_RE = /(?:^|\s)p([1-4])(?=\s|$)/i
const LABEL_TOKEN_RE = /(?:^|\s)#([a-zA-Z0-9_-]+)(?=\s|$)/g
const DUE_TOKEN_RE = /(?:^|\s)@(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next\s+week)(?=\s|$)/i

export interface ParsedQuickTask {
  readonly cleanTitle: string
  readonly priority: Priority | null
  readonly labels: readonly string[]
  readonly dueText: string | null
}

function capitalizeWord(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}

export function parseQuickTaskInput(rawInput: string): ParsedQuickTask {
  let working = rawInput

  let priority: Priority | null = null
  const pMatch = PRIORITY_TOKEN_RE.exec(working)
  if (pMatch) {
    priority = Number(pMatch[1]) as Priority
    working = working.replace(PRIORITY_TOKEN_RE, ' ')
  }

  const labels: string[] = []
  let lMatch: RegExpExecArray | null
  LABEL_TOKEN_RE.lastIndex = 0
  while ((lMatch = LABEL_TOKEN_RE.exec(rawInput)) !== null) {
    const tag = lMatch[1].toLowerCase()
    if (!labels.includes(tag)) {
      labels.push(tag)
    }
  }
  if (labels.length > 0) {
    working = working.replace(LABEL_TOKEN_RE, ' ')
  }

  let dueText: string | null = null
  const dMatch = DUE_TOKEN_RE.exec(working)
  if (dMatch) {
    dueText = capitalizeWord(dMatch[1].replace(/\s+/g, ' '))
    working = working.replace(DUE_TOKEN_RE, ' ')
  }

  const cleanTitle = working.replace(/\s{2,}/g, ' ').trim()

  return {
    cleanTitle: cleanTitle || rawInput.trim(),
    priority,
    labels,
    dueText,
  }
}
