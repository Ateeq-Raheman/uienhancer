import preset from 'frappe-ui/tailwind'

export default {
  presets: [preset],
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
    './node_modules/frappe-ui/src/components/**/*.{vue,js,ts,jsx,tsx}',
    './node_modules/frappe-ui/src/utils/**/*.{js,ts}',
    './node_modules/frappe-ui/frappe/**/*.{vue,js,ts}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
      colors: {
        // `ink` stays only for border/background utilities (`border-ink/N`,
        // `bg-ink/N`) — those work fine since frappe-ui doesn't override
        // `borderColor`/`backgroundColor` for the key "ink". Text color is
        // `fg` instead of `ink` — see the note above `textColor` below for
        // why the same name can't be reused there. `surface` is renamed to
        // `panel` for the same reason on the `backgroundColor` side.
        ink: 'rgb(var(--ue-ink) / <alpha-value>)',
        canvas: 'rgb(var(--ue-canvas) / <alpha-value>)',
        fg: 'rgb(var(--ue-ink) / <alpha-value>)',
        panel: 'rgb(var(--ue-surface) / <alpha-value>)',
      },
      // frappe-ui's own plugin declares `textColor.ink` and
      // `backgroundColor.surface` as entire nested color families (its own
      // design-token names, e.g. `text-ink-gray-9`, consumed internally via
      // `@apply bg-surface-gray-2` etc. in frappe-ui's own component CSS).
      // Redeclaring `textColor.ink`/`backgroundColor.surface` as a plain
      // string (tried first) *replaces* that whole nested object outright —
      // it broke frappe-ui's own `@apply` rules at build time. So instead of
      // reclaiming those two names, our own tokens use different names
      // entirely (`fg` for text, `panel` for backgrounds) and never touch
      // `textColor`/`backgroundColor` here at all. (For the record: this is
      // also why `.text-ink`, `.text-ink/60`, etc. compiled to nothing
      // earlier — confirmed directly in the built CSS — every element using
      // them had no color rule and silently fell back to the browser's
      // default black, invisible the moment the canvas went dark, and
      // "correct" in light mode only by coincidence.)
      boxShadow: {
        glow: '0 8px 24px -8px rgb(2 132 199 / 0.3)',
        card: '0 1px 2px rgb(11 11 16 / 0.04), 0 8px 24px -12px rgb(11 11 16 / 0.10)',
        'card-hover': '0 4px 12px rgb(11 11 16 / 0.06), 0 20px 40px -16px rgb(2 132 199 / 0.18)',
        // "Premium" primary-action treatment: an inset top highlight (glossy
        // sheen) plus a tight contact shadow and a soft ambient glow — reads
        // as a deliberately crafted button instead of a flat color fill.
        premium: 'inset 0 1px 0 0 rgb(255 255 255 / 0.25), 0 1px 2px rgb(11 11 16 / 0.15), 0 12px 24px -8px rgb(29 78 216 / 0.45)',
        'premium-sm': 'inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 2px rgb(11 11 16 / 0.12), 0 6px 14px -6px rgb(29 78 216 / 0.4)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'rise-in': {
          from: { opacity: 0, transform: 'translateY(10px) scale(0.98)' },
          to: { opacity: 1, transform: 'translateY(0) scale(1)' },
        },
        'pop-in': {
          from: { opacity: 0, transform: 'scale(0.94) translateY(-6px)' },
          to: { opacity: 1, transform: 'scale(1) translateY(0)' },
        },
        shimmer: {
          from: { backgroundPosition: '200% 0' },
          to: { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
        'rise-in': 'rise-in 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'pop-in': 'pop-in 0.2s cubic-bezier(0.16, 1, 0.3, 1) both',
        shimmer: 'shimmer 1.8s linear infinite',
      },
    },
  },
}
