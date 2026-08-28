# UI Enhancer — Resume Context

**Purpose of this file**: unlike `IMPROVEMENTS.md` (an append-only historical
log of every question asked and answer given, never edited), this file is a
**live, overwritten-in-place snapshot** of exactly where work stands right
now. If this session is interrupted, a fresh session should read this file
first to know what's done, what's in progress, and what to do next —
without needing the full conversation history.

**Always update this file's "In progress / next up" section before finishing
a turn that leaves work mid-flight. Overwrite it — don't append.**

---

## Project

Custom Vue 3 + frappe-ui SPA at `frontend/`, served at `/uienhancer`,
replacing the classic Frappe Desk UI for this ERPNext site. Builds to
`uienhancer/public/frontend/` via `cd frontend && npm run build`. Backend
app is `uienhancer/` (Python, minimal — `hooks.py`, `install.py`,
`www/uienhancer.py` for the route + boot context).

Test site: `standardtouch` (bench site), default company "StandardTouch".

## Docs in this repo (three, each with a different job)

- `IMPROVEMENTS.md` — append-only historical log of every question/fix.
- `CONTEXT.md` (this file) — live resume-state snapshot, overwritten in place.
- `FUNCTIONALITY.md` — **new**, living feature+flow-diagram reference (Mermaid
  diagrams per feature: routing, meta loading, list, form, child table,
  permissions, tree-doctype gap, dark mode, command palette, branding).
  **Update it whenever a feature is added/changed/removed** — this is a
  standing convention now, not a one-off.

## In progress / next up

Nothing is mid-flight right now. Last turn was investigative, not a code
change: answered "how is tree view handled" and "does permission visibility
match Frappe Desk" by reading code + live-testing `Item Group`, wrote the
findings into `FUNCTIONALITY.md` §7/§8 (see below), no fixes attempted yet
since the user hasn't asked for fixes on these two items.

**Confirmed findings this turn (documented in `FUNCTIONALITY.md`, not yet fixed):**
- **Tree doctypes** (`is_tree: 1` — 17 on this site: Item Group, Account,
  Warehouse, Employee, Cost Center, Territory, Department, Sales Person,
  Task, Company, etc.) have **no special handling** — `DocTypeList.vue` never
  checks `is_tree`, so they render as an ordinary flat table. Confirmed live:
  `Item Group` shows 7 rows with "Parent Item Group"/"Is Group" as plain
  columns, no hierarchy/expand-collapse at all.
- **Permission parity with Frappe Desk**: record-level create/write/delete/
  submit/cancel checks DO match Desk (`usePermission` + `has_permission`,
  already gating buttons/read-only state). Three things do NOT match Desk:
  (1) field-level `permlevel` is not checked anywhere in `DocField.vue` — a
  field restricted to a permlevel a user lacks in Desk is still fully
  visible/editable here; (2) `data/workspace.js` only filters
  `Workspace.public: 1`, with no role-based filtering, so every public
  workspace shows in the sidebar regardless of the user's roles (Desk hides
  workspaces the user's roles don't grant); (3) no doctype-level "read"
  permission is pre-checked (`usePermission` is never called with
  `perm_type: 'read'`) — a user without read access just hits a server error
  instead of the doctype being cleanly absent from navigation.

Neither of these has been fixed — purely investigative/documentation this
turn, matching the audit-style nature of the question asked.

**Color history superseded — this section is the only one that matters now.**
Every prior sidebar color (blue → pale blue → amber "light brown" → neutral
gray → solid amber → an eyeballed earthy palette from a reference
screenshot) is obsolete. The user then gave **exact hex swatches** in a
follow-up image — these are ground truth, not another approximation:

| Hex | Name | Role in this app |
|---|---|---|
| `#223030` | Deep Forest Green | light-mode `ink` (text) / dark-mode `canvas` (bg) |
| `#523D35` | Dark Burgundy Brown | sidebar border, dark-mode `surface` (cards) |
| `#959D90` | Muted Sage Green | primary accent — sidebar active-nav, logo badge, chip #3 |
| `#BBA38F` | Warm Tan/Camel | secondary accent — chip #2/#4 gradient partner |
| `#E8D9CD` | Soft Blush Beige | light-mode `surface` (cards) |
| `#EFEFE9` | Off-White Cream | light-mode `canvas` (bg) / dark-mode `ink` (text) |

**Confirmed done and closed:**
- ChildTable pencil dialog on Item's "UOMs" showing only 2 fields: checked
  the real doctype (`bench execute`) — **UOM Conversion Detail** genuinely
  only has 2 fields (`uom`, `conversion_factor`). Not a bug, no action taken.

**Currently applied (exact state of the code right now):**
- `frontend/src/index.css` `:root` tokens now built directly from the table
  above: light `--ue-ink: 34 48 48` (#223030), `--ue-canvas: 239 239 233`
  (#EFEFE9), `--ue-surface: 232 217 205` (#E8D9CD); dark
  `--ue-ink: 239 239 233` (#EFEFE9), `--ue-canvas: 34 48 48` (#223030),
  `--ue-surface: 82 61 53` (#523D35). Light and dark mode literally share
  the same six swatches, just with ink/canvas roles swapped.
- `AppShell.vue` sidebar `<aside>`: `bg-[#223030]` / `border-[#523D35]`,
  always dark regardless of the app's own light/dark toggle (matches the
  reference — the sidebar doesn't visually change with a theme switch).
  Every nav/text/hover class inside it still uses explicit `white/*` values
  (not `fg`/`panel`), same reasoning as before — those tokens follow the
  *canvas* theme, not the sidebar's fixed dark background. Active-nav accent
  and the logo fallback badge are now exactly `#959D90` (Sage Green), border
  `#523D35`, replacing the earlier eyeballed `green-400`/Tailwind-green
  guess.
- Topbar unchanged from last turn: `bg-canvas border-b border-ink/8` (now
  resolves to the exact cream/forest-green swap above instead of the earlier
  eyeballed values).
- `data/colors.js` `PALETTE` (icon-chip/badge colors) was briefly rebuilt
  using the exact hexes, **then reverted one step back** the same session —
  see "Icon-chip palette reverted" below, this is the part that changed
  again most recently.

**Icon-chip palette reverted (most recent change — supersedes the bullet
above for this one file only).** The user sent live screenshots (Home page
shortcuts, CRM workspace cards) showing the exact-hex chip palette rendering
too muted/uniform for small icon circles, and said to revert it back a step.
`data/colors.js` `PALETTE` is now back to the **named-Tailwind earthy
rotation** (green/orange/amber/red/gray — the version from Entry 15), not
the exact-hex version. **The sidebar, canvas, and topbar keep the exact
brand hexes from the swatch table above — only this one chip-rotation file
was reverted.** Confirmed via the same live screenshots that this was a
colloquial "these colors look dull/dark" complaint, not literally about the
app's light/dark theme toggle (asked the user directly to disambiguate,
confirmed: they meant the screenshots shown, which were both in light mode —
moon icon visible in both).

**Also fixed this turn: the "Good morning" greeting at 4am bug.**
`WorkspaceView.vue`'s time-of-day greeting bucketed anything before noon as
"Good morning" with no separate late-night range, so very early hours (e.g.
4:48am, confirmed via the dev machine's own `date` command matching the
screenshot's timestamp) incorrectly showed "Good morning" instead of
something like "Good evening." Added an `hour < 5` bucket mapping to "Good
evening" before the existing morning/afternoon/evening buckets.

**Realization worth remembering: the user's screenshots are from Safari, not
Chrome.** Every screenshot shared this session shows Safari's browser chrome
(rounded tabs, the "127.0.0.1" address bar style, Safari's icon set) — this
tool's browser automation only drives **Chrome**, and only when the Claude
extension is connected there. The repeated "Browser extension is not
connected" result across many checks this session isn't a flaky connection
to retry — **it's a different, un-drivable browser being used for manual
testing.** Stop retrying the Chrome connection reflexively; instead, either
ask the user to test in Chrome with the extension installed if live
automation is actually needed, or keep relying on compiled-CSS grep plus the
screenshots the user pastes in manually (as has been happening all session)
— that combination has been working fine as a verification loop even though
it's not literally "seen by Claude in a live browser."

**Open question, still unresolved, ask on resume if not already answered:**
primary action elements (Save button, New button, the command palette's
accent stripe, several hover states on breadcrumbs/search/workspace links)
are still Tailwind blue — a deliberate two-tone choice from `IMPROVEMENTS.md`
Entry 9, not an oversight, but possibly inconsistent next to the exact
earthy sidebar/canvas now. Full call-site list: `components/WorkspaceChart.vue`,
`components/ChildTable.vue`, `components/CommandPalette.vue`,
`components/WorkspaceView.vue`, `layouts/AppShell.vue` (search button
hover), `pages/DocTypeList.vue`, `pages/DocTypeForm.vue`. Ask before
touching these — don't assume.

**Not confirmed via Claude's own live browser session** — see the Safari
realization above; this is expected going forward, not a blocker, as long as
the user keeps confirming via their own screenshots and compiled-CSS grep
keeps backing up that the intended classes actually built.

**Requested but not yet started:**
- **List view filters** — user's request was cut off mid-sentence
  ("...and all the filter"), so scope is genuinely unclear. Don't guess at a
  full design; when picked up, either ask what they specifically want
  filterable, or start with a minimal, clearly-scoped version (e.g. one
  "add filter: field + operator + value" control next to Sort on
  `DocTypeList.vue`) and confirm before expanding it.

**Longer-standing queued items** (see `IMPROVEMENTS.md` Entries 5/6/8 for
the original context on each — not repeated in full here):
- No bulk actions on list view (row checkboxes, bulk delete/update).
- Several fieldtypes still fall back to a generic text/number control
  instead of a real one: Rating, Color, Geolocation, Duration, Barcode,
  JSON, Table MultiSelect.
- No naming-dialog support for doctypes that prompt for a name pattern.
- No realtime/socket.io — no edit-conflict warning if two people edit the
  same record.
- No accessibility pass done yet (contrast, focus-visible, keyboard nav).
- Submit/Cancel workflows and a genuinely child-table-heavy doctype (Sales
  Invoice, Purchase Order) have not been walked through end-to-end live.
- `Home.vue`'s empty-state fallback (only renders when no "Home" workspace
  exists at all) is still essentially untested — this site always has one.

## Known-good, verified-live (don't re-litigate unless something regresses)

- **Dark mode**: fully working both directions. Root cause of the earlier
  "text invisible" bug: frappe-ui's own Tailwind plugin reserves
  `textColor.ink` and `backgroundColor.surface` as its own nested token
  families — a flat `colors.ink`/`colors.surface` gets silently shadowed for
  *text*/*background* utilities specifically (border/other utilities are
  unaffected). **Never name a custom text or background color token `ink` or
  `surface`.** This app's tokens are `fg` (text) and `panel` (background),
  both backed by `--ue-ink`/`--ue-surface` CSS variables that flip under
  `:root[data-theme="dark"]` (`data/theme.js` sets the attribute, persists
  to `localStorage`, applied eagerly in `main.js` before mount).
- **Single doctypes** (Manufacturing Settings, Website Settings, any
  `*Settings` page): `DocTypeList.vue` checks `meta.doc?.issingle` and
  redirects straight to the form instead of calling `get_list` (which throws
  a `ProgrammingError` for Singles — there's no per-doctype table to list).
- **Home page**: shows a time-of-day greeting instead of literally repeating
  "Home" under the breadcrumb (`WorkspaceView.vue`, scoped to `name==='Home'`
  only — every other workspace still shows its real title).
- **Child-table editing**: correct columns per child doctype (fixed a real
  bug where `useDocMeta`'s `with_parent: 1` bundle response wasn't reliably
  ordered — now matches by doctype name, not array position), add row,
  delete row, inline cell editing with the right control per fieldtype, and
  a pencil-icon dialog per row exposing *every* field of the child doctype
  (not just the visible columns).
- **Sidebar/topbar chrome**: neutral gray/charcoal (light gray in light
  mode, graphite in dark mode) — deliberately neutral, not another colored
  guess, after blue/purple/amber were each tried and didn't land. Active
  nav state and logo-fallback badge use the same blue accent as buttons.
- **Sidebar branding**: real company name (`Global Defaults.default_company`
  → `Company.company_name`) + logo, preferring `Website Settings.app_logo`
  over `Company.company_logo` (the latter is commonly empty even on a
  branded site), falling back to a generated initial-letter badge if
  neither logo exists *or* if the configured logo fails to load (defensive
  `@error` handler — never show a broken-image icon).
- **Sticky form header**: fully opaque (`bg-canvas`, no `/90` + blur) — was
  letting scrolled colored section content visibly bleed through at the
  seam.
- Unsaved-changes guard works (native `beforeunload` on tab close/reload,
  custom `confirmDialog` on in-app navigation). **Caveat for
  browser-automation testing**: this can get a tab stuck on a repeated
  native dialog that automation can't dismiss — if testing a dirty form,
  save/discard through the UI first, or expect to ask the user to manually
  dismiss a stuck "Leave site?" prompt.
- Command palette (⌘K), sidebar "Jump to a doctype" (width + overflow
  fixed), mobile/tablet off-canvas sidebar drawer, premium button/pill
  shadows — all previously verified; see `IMPROVEMENTS.md` Entries 6-10 for
  detail if something seems off and needs re-diagnosis.

## Architecture notes worth remembering

- frappe-ui's Tailwind preset **replaces** Tailwind's default color palette
  (only gray/blue/green/red/amber/orange/yellow/teal/cyan/purple/pink/violet
  exist — e.g. `emerald`/`sky`/`fuchsia`/`rose` silently produce no CSS).
  Always verify a new color class actually compiled
  (`grep` the built CSS in `uienhancer/public/frontend/assets/`) before
  trusting it rendered.
- frappe-ui's preset also reserves `textColor.ink` / `backgroundColor.surface`
  — see "Dark mode" above. Don't redeclare those two keys directly either;
  doing so once already broke the production build (it replaces frappe-ui's
  whole nested object at that key, deleting sub-keys their own `@apply`
  rules depend on). Use different names instead (this app: `fg`, `panel`).
- `FormControl`/`Link`/`Select`/`Combobox` all default to `variant="subtle"`
  (borderless, filled look) — use `variant="outline"` for a real visible
  border, which is the convention this whole app follows now.
- `useDocMeta(doctype)` is a shared, module-level cache (`data/meta.js`) —
  used for the main form/list doctype *and* for child doctypes inside
  `ChildTable.vue`. It always passes `with_parent: 1`, which returns a
  *bundle* of related doctypes; the matching doc is found by name, not by
  assuming it's first in the array.
- Company/app branding: `data/company.js`.
- The Chrome browser-automation extension connects/disconnects
  unpredictably across turns in this environment — always attempt a
  connection check before claiming something is "verified live" vs. "built
  and reasoned through but unverified." Never claim live verification that
  didn't actually happen. When it IS connected, a dirty form's
  `beforeunload` guard can strand a tab on a native dialog the automation
  can't dismiss — see the caveat above.

## Build/verify loop (repeat after every code change)

```
cd /Users/ateeq/frappe-bench/apps/uienhancer/frontend && npm run build
```
This can take 1-5 minutes; consider `run_in_background: true` for the Bash
call and waiting on the task notification rather than blocking.

Then, if the browser extension is connected: navigate to
`http://localhost:8000/uienhancer`, check console errors, screenshot the
affected page(s). If not connected: grep the compiled CSS/JS in
`uienhancer/public/frontend/assets/` to confirm the intended classes/logic
actually made it into the build before claiming a fix is done.
