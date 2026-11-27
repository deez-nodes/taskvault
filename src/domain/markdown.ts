import type { ChecklistProgress } from './types'

const CHECKLIST_RE = /^(\s*)[-*]\s+\[([ xX])\]\s*(.*)$/
const FENCE_RE = /^```/

export function extractChecklistProgress(markdown: string): ChecklistProgress {
  if (!markdown) return { completed: 0, total: 0, items: [] }
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const items: { lineIndex: number; text: string; checked: boolean }[] = []
  let completed = 0
  let inFence = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (FENCE_RE.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const match = CHECKLIST_RE.exec(line)
    if (match) {
      const checked = match[2].toLowerCase() === 'x'
      if (checked) completed++
      items.push({
        lineIndex: i,
        text: match[3] || 'Untitled step',
        checked,
      })
    }
  }

  return { completed, total: items.length, items }
}

export function toggleChecklistLine(markdown: string, lineIndex: number): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  if (lineIndex < 0 || lineIndex >= lines.length) return markdown
  const match = CHECKLIST_RE.exec(lines[lineIndex])
  if (!match) return markdown

  const indent = match[1]
  const nextMark = match[2].toLowerCase() === 'x' ? ' ' : 'x'
  lines[lineIndex] = `${indent}- [${nextMark}] ${match[3]}`
  return lines.join('\n')
}

export function appendChecklistItem(markdown: string, itemText: string): string {
  const trimmedItem = itemText.trim()
  if (!trimmedItem) return markdown
  const normalized = markdown.replace(/\r\n/g, '\n')
  if (!normalized.trim()) {
    return `- [ ] ${trimmedItem}`
  }
  const suffix = normalized.endsWith('\n') ? '' : '\n'
  return `${normalized}${suffix}- [ ] ${trimmedItem}`
}
