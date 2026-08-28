import { ref } from 'vue'

const STORAGE_KEY = 'uienhancer:theme'

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // ignore storage errors (private mode, quota, etc.)
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(value) {
  document.documentElement.dataset.theme = value
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // ignore storage errors
  }
}

export const theme = ref(getInitialTheme())

// Applied at module-load time (imported eagerly from main.js) so the
// attribute is set before Vue mounts/paints anything — avoids a
// light-then-dark flash on load for users who saved a dark preference.
applyTheme(theme.value)

export function setTheme(value) {
  theme.value = value
  applyTheme(value)
}

export function toggleTheme() {
  setTheme(theme.value === 'dark' ? 'light' : 'dark')
}
