const STORAGE_VERSION = 'v1'
const WORKSPACE_KEY = `butter-workspace:${STORAGE_VERSION}`

// Module-level Map cache per vercel-react-best-practices (js-cache-storage & client-localstorage-schema)
const storageCache = new Map<string, string | null>()

let listenersBound = false

function ensureCacheInvalidationListeners(): void {
  if (listenersBound || typeof window === 'undefined') return
  listenersBound = true

  window.addEventListener('storage', (event) => {
    if (event.key) {
      storageCache.delete(event.key)
    } else {
      storageCache.clear()
    }
  })

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        storageCache.clear()
      }
    })
  }
}

export function readCachedStorage(key: string): string | null {
  ensureCacheInvalidationListeners()
  if (!storageCache.has(key)) {
    try {
      const value = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
      storageCache.set(key, value)
    } catch {
      storageCache.set(key, null)
    }
  }
  return storageCache.get(key) ?? null
}

export function writeCachedStorage(key: string, value: string): void {
  ensureCacheInvalidationListeners()
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value)
    }
    storageCache.set(key, value)
  } catch {
    // Ignore private-browsing or quota errors safely
  }
}

export function loadPersistedWorkspace<T>(): T | null {
  const raw = readCachedStorage(WORKSPACE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function savePersistedWorkspace<T>(state: T): void {
  try {
    writeCachedStorage(WORKSPACE_KEY, JSON.stringify(state))
  } catch {
    // Ignore serialization errors
  }
}
