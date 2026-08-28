import { reactive } from 'vue'

const STORAGE_KEY = 'uienhancer:recent-doctypes'

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

export const recentDoctypes = reactive(load())

export function pushRecentDoctype(doctype) {
  const idx = recentDoctypes.indexOf(doctype)
  if (idx !== -1) recentDoctypes.splice(idx, 1)
  recentDoctypes.unshift(doctype)
  if (recentDoctypes.length > 6) recentDoctypes.length = 6
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentDoctypes))
  } catch {
    // ignore storage errors (private mode, quota, etc.)
  }
}
