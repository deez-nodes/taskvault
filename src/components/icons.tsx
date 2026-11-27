import { memo } from 'react'

// Static SVG JSX hoisted outside components per vercel-react-best-practices (rendering-hoist-jsx & bundle-barrel-imports)
export const ADD_CIRCLE_ICON = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <circle cx="10" cy="10" r="9" fill="#de4c4a" />
    <path d="M10 6v8M6 10h8" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

export const PLUS_SMALL_ICON = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M7 2.5v9M2.5 7h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)

export const SEARCH_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="7" cy="7" r="4.75" stroke="currentColor" strokeWidth="1.35" />
    <path d="M10.6 10.6L13.8 13.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
)

export const INBOX_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2.5 9.2L4.1 3.5h7.8l1.6 5.7v3.3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V9.2Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path
      d="M2.7 9.3h3.1a2.2 2.2 0 0 0 4.4 0h3.1"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
)

export const FILTERS_GRID_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="2.2" y="2.2" width="4.6" height="4.6" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <rect x="9.2" y="2.2" width="4.6" height="4.6" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <rect x="2.2" y="9.2" width="4.6" height="4.6" rx="1" stroke="currentColor" strokeWidth="1.3" />
    <rect x="9.2" y="9.2" width="4.6" height="4.6" rx="1" stroke="currentColor" strokeWidth="1.3" />
  </svg>
)

export const MARKDOWN_DOC_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1.8" y="3" width="12.4" height="10" rx="1.8" stroke="currentColor" strokeWidth="1.3" />
    <path
      d="M4.2 10.2V5.8L6.1 8l1.9-2.2v4.4M10.8 5.8v4.2m0 0-1.4-1.5m1.4 1.5 1.4-1.5"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const SIDEBAR_PANEL_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="2" y="2.5" width="12" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.3" />
    <path d="M6.2 2.5v11" stroke="currentColor" strokeWidth="1.3" />
  </svg>
)

export const BELL_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M8 2.4a3.8 3.8 0 0 0-3.8 3.8v2.4l-1.1 1.6h9.8l-1.1-1.6V6.2A3.8 3.8 0 0 0 8 2.4Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <path d="M6.6 12.2a1.5 1.5 0 0 0 2.8 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
)

export const CHEVRON_DOWN_ICON = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const CHEVRON_RIGHT_ICON = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M4.5 3L7.5 6L4.5 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const CHEVRON_LEFT_ICON = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M7.5 3L4.5 6L7.5 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const DOTS_HORIZONTAL_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="4" cy="8" r="1.15" fill="currentColor" />
    <circle cx="8" cy="8" r="1.15" fill="currentColor" />
    <circle cx="12" cy="8" r="1.15" fill="currentColor" />
  </svg>
)

export const SECTION_BOX_PLUS_ICON = (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.25" />
    <path d="M7.5 4.8v5.4M4.8 7.5h5.4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
  </svg>
)

export const TAG_TINY_ICON = (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M1.8 6.4V2.5a.7.7 0 0 1 .7-.7h3.9l3.8 3.8a1 1 0 0 1 0 1.4L7.6 9.6a1 1 0 0 1-1.4 0L1.8 6.4Z"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <circle cx="4.2" cy="4.2" r="0.8" fill="currentColor" />
  </svg>
)

export const CALENDAR_TINY_ICON = (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <rect x="1.6" y="2.4" width="8.8" height="8" rx="1.4" stroke="currentColor" strokeWidth="1.15" />
    <path d="M4 1.4v1.8M8 1.4v1.8M1.6 4.8h8.8" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
  </svg>
)

export const SUBTASK_BRANCH_ICON = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <circle cx="3.2" cy="3" r="1.3" stroke="currentColor" strokeWidth="1.1" />
    <circle cx="8.8" cy="9" r="1.3" stroke="currentColor" strokeWidth="1.1" />
    <path d="M3.2 4.3v2.2a2.5 2.5 0 0 0 2.5 2.5h1.8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
  </svg>
)

export const NOTE_LINES_ICON = (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2 3.2h8M2 6h8M2 8.8h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

export const PENCIL_ICON = (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M9.6 2.3l2.1 2.1-6.9 6.9-2.7.6.6-2.7 6.9-6.9Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
)

export const DISPLAY_SLIDERS_ICON = (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="2" y="2.5" width="12" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.25" />
    <path d="M5.5 5.2v5.6M8 5.2v5.6M10.5 5.2v5.6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
  </svg>
)

export const CLOSE_ICON = (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
    <path d="M3.5 3.5l8 8M11.5 3.5l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)

export const TRASH_ICON = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M2.5 3.8h9M5.2 3.8V2.6a.8.8 0 0 1 .8-.8h2a.8.8 0 0 1 .8.8v1.2M3.6 3.8l.5 7.6a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.5-7.6"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const DOWNLOAD_ICON = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M7 2.2v6.8m0 0L4.5 6.5M7 9l2.5-2.5M2.5 11.5h9"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const UPLOAD_ICON = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M7 9.2V2.4m0 0L4.5 4.9M7 2.4l2.5 2.5M2.5 11.5h9"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const HELP_CIRCLE_ICON = (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.25" />
    <path
      d="M6.5 6.3a1.6 1.6 0 1 1 2.3 1.4c-.5.3-.8.6-.8 1.2M8 11.3h.01"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
)

export const CHECK_TINY_ICON = (
  <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2.5 6.3L5 8.8L9.6 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ProjectHashMark = memo(function ProjectHashMark({
  color,
  size = 'sm',
}: {
  readonly color: string
  readonly size?: 'sm' | 'lg'
}) {
  return (
    <span
      className={size === 'lg' ? 'hash-mark hash-mark--lg' : 'hash-mark'}
      style={{ color }}
      aria-hidden="true"
    >
      #
    </span>
  )
})
