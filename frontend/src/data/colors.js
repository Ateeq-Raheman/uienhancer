// Color-plate palette: each entry is one hue at three strengths —
// `soft` (very light wash, for whole card/section backgrounds so pages don't
// read as flat white), `bg` (a stronger light tint, for icon chips/badges/
// header bands), and `gradient`/`text` for solid chips and labels. Same
// family dark-to-light gradients read calmer than mixed-hue ones. Deterministic
// per key (same label always gets the same color) so the UI doesn't reshuffle
// on reload.
//
// Every entry also carries its own `dark:` variants inline, since Tailwind's
// `dark:` variant is pure CSS (activated by `[data-theme="dark"]` on <html>,
// see data/theme.js) — baking both light and dark classes into one static
// string means colorFor() itself never needs to know or care which theme is
// active; the browser just applies whichever set of classes matches.
//
// Only uses color families frappe-ui's Tailwind preset actually defines
// (its `theme.colors` replaces Tailwind's default palette entirely) — gray,
// blue, green, red, amber, orange, yellow, teal, cyan, purple, pink, violet.
// Anything else (emerald, sky, fuchsia, rose, ...) silently produces no CSS.
//
// Reverted one step back to the named-Tailwind earthy rotation (green,
// orange, amber, red, gray) — the exact-hex brand-swatch version tried
// briefly here read too muted/uniform for these small icon chips, and the
// user asked to revert this specific palette back to how it was before
// that change. The sidebar/canvas/topbar keep the exact brand hexes
// (see index.css, AppShell.vue) — only this chip rotation was reverted.
const PALETTE = [
  {
    soft: 'bg-green-50 dark:bg-green-900/30',
    bg: 'bg-green-100 dark:bg-green-900/50',
    border: 'border-green-200 dark:border-green-800',
    gradient: 'from-green-600 to-green-400',
    text: 'text-green-700 dark:text-green-300',
  },
  {
    soft: 'bg-orange-50 dark:bg-orange-900/30',
    bg: 'bg-orange-100 dark:bg-orange-900/50',
    border: 'border-orange-200 dark:border-orange-800',
    gradient: 'from-orange-600 to-orange-400',
    text: 'text-orange-700 dark:text-orange-300',
  },
  {
    soft: 'bg-amber-50 dark:bg-amber-900/30',
    bg: 'bg-amber-100 dark:bg-amber-900/50',
    border: 'border-amber-200 dark:border-amber-800',
    gradient: 'from-amber-600 to-amber-400',
    text: 'text-amber-700 dark:text-amber-300',
  },
  {
    soft: 'bg-red-50 dark:bg-red-900/30',
    bg: 'bg-red-100 dark:bg-red-900/50',
    border: 'border-red-200 dark:border-red-800',
    gradient: 'from-red-700 to-red-500',
    text: 'text-red-800 dark:text-red-300',
  },
  {
    soft: 'bg-gray-50 dark:bg-gray-800/40',
    bg: 'bg-gray-100 dark:bg-gray-800/60',
    border: 'border-gray-300 dark:border-gray-700',
    gradient: 'from-gray-700 to-gray-500',
    text: 'text-gray-700 dark:text-gray-300',
  },
]

export function colorFor(key) {
  const str = String(key ?? '')
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0
  }
  return PALETTE[hash % PALETTE.length]
}
