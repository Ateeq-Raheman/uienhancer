# UI Enhancer — Functionality & Flow Reference

**Purpose of this file**: a living catalogue of every piece of functionality this
app has, each with a diagram of how it actually flows through the code. This is
different from the other two docs:

- `IMPROVEMENTS.md` — append-only history of *what was asked and what was done*.
- `CONTEXT.md` — a live snapshot of *where work currently stands* (in progress,
  next up, known-good).
- **This file** — a live reference of *how the finished app works*, organized by
  feature, not by conversation history. Read this to understand the system;
  read `CONTEXT.md` to understand the current task; read `IMPROVEMENTS.md` to
  understand why a decision was made.

**Maintenance rule: update this file whenever a feature is added, removed, or
its flow changes.** Overwrite the relevant section in place — don't append a
changelog inside this file (that's what `IMPROVEMENTS.md` is for). If a new
feature has no diagram yet, add one in the same pass that ships the feature,
not later.

---

## Table of contents

1. [App boot & routing](#1-app-boot--routing)
2. [Sidebar / workspace navigation](#2-sidebar--workspace-navigation)
3. [Doctype metadata loading](#3-doctype-metadata-loading)
4. [List view](#4-list-view)
5. [Form view (load, save, submit/cancel)](#5-form-view-load-save-submitcancel)
6. [Child table editing](#6-child-table-editing)
7. [Permission checks](#7-permission-checks)
8. [Tree-doctype handling — known gap](#8-tree-doctype-handling--known-gap)
9. [Dark mode](#9-dark-mode)
10. [Command palette](#10-command-palette)
11. [Company branding](#11-company-branding)

---

## 1. App boot & routing

`main.js` applies the persisted theme class before mounting (avoids a flash of
the wrong theme), then mounts the Vue app with `vue-router`. All routes render
inside `AppShell.vue` (sidebar + topbar + `<RouterView>`); there is no separate
login page — the app assumes an existing Frappe session cookie and relies on
the server to redirect to `/login` if the session is invalid.

```mermaid
flowchart TD
    A[Browser loads /uienhancer] --> B[main.js: apply saved theme to html tag]
    B --> C[Mount Vue app + router]
    C --> D[AppShell.vue renders]
    D --> E[RouterView resolves current route]
    E --> F1[/ → Home.vue/]
    E --> F2[/workspace/:name → WorkspaceView.vue/]
    E --> F3[/:doctype → DocTypeList.vue/]
    E --> F4[/:doctype/new → DocTypeForm.vue new mode/]
    E --> F5[/:doctype/:name → DocTypeForm.vue edit mode/]
```

## 2. Sidebar / workspace navigation

`data/workspace.js` fetches all `Workspace` records where `public: 1` (no
role filtering — see [§7](#7-permission-checks) for why that matters).
`AppShell.vue` renders top-level workspaces (`!parent_page`) as the "Modules"
list, plus a static "Home" link and a "Recent" list of doctypes visited this
session (`data/recent.js`).

```mermaid
flowchart LR
    A[useWorkspaceList] -->|get_list Workspace public=1| B[listState.all]
    B --> C[topLevelWorkspaces: filter parent_page empty]
    C --> D[AppShell sidebar: Modules section]
    E[Click a module] --> F["/workspace/:name"]
    F --> G[WorkspaceView.vue]
    G --> H[useWorkspace name: get Workspace doc]
    H --> I[Render cards / shortcuts / charts from workspace content JSON]
```

## 3. Doctype metadata loading

`data/meta.js`'s `useDocMeta(doctype)` is a shared, module-level cache used by
both the main form/list page and by `ChildTable.vue` for child doctypes. It
always requests `with_parent: 1`, which returns a *bundle* of related
doctypes (parent + every child table doctype it references) in an
unpredictable order — the code matches the wanted doctype by name, never by
array position (this was a real bug, fixed — see `IMPROVEMENTS.md`).

```mermaid
flowchart TD
    A[useDocMeta doctype] --> B{Already cached?}
    B -- yes --> Z[Return cached reactive state]
    B -- no --> C["getdoctype(doctype, with_parent=1)"]
    C --> D[Response: bundle of docs, order not guaranteed]
    D --> E[Find main = docs.find name === doctype]
    E --> F[state.doc = main, state.fields = main.fields]
    D --> G[For every other doc in bundle]
    G --> H[state.childMeta name = that child's fields]
```

## 4. List view

`DocTypeList.vue` loads meta first. If the doctype is a **Single**
(`issingle: 1`), it redirects straight to the form (Singles have no table to
list — calling `get_list` on one throws a server `ProgrammingError`).
Otherwise it builds a `list` resource with the "in list view" fields as
columns and calls `list.reload()`. Search, sort, and pagination all re-trigger
`list.reload()` with updated params. Row click navigates to the form.

```mermaid
flowchart TD
    A[Navigate to /:doctype] --> B[useDocMeta doctype]
    B --> C{meta.doc.issingle?}
    C -- yes --> D["router.replace /:doctype/:doctype"]
    C -- no --> E[columns = in_list_view fields, max shown]
    E --> F[list.fields = column fieldnames]
    F --> G[list.reload]
    G --> H[Render table rows]
    H --> I[Click row] --> J["/:doctype/:name"]
    K[Type in search box] --> G
    L[Change Sort] --> G
    M[Click Previous/Next] --> G
```

**Known gap**: no hierarchy rendering for tree doctypes — see [§8](#8-tree-doctype-handling--known-gap).
No filter UI yet beyond the free-text name search (queued, scope not yet
defined with the user). No bulk row selection/actions.

## 5. Form view (load, save, submit/cancel)

`DocTypeForm.vue` handles both `/new` and `/:name` routes. For an existing
record it calls `frappe.client.get`; for a new one it seeds `values` from
each field's schema default, casting by fieldtype (`castDefault()` — Check →
`0`/`1` number, Int/Float/Currency/Percent → `Number()`, everything else
left as-is; this fixed a real bug where a Check field's string default
`"0"` was truthy in Python and broke server-side validation).

Save calls `frappe.client.insert` (new) or `frappe.client.set_value`/`save`
(existing) per field. Submit/Cancel call `frappe.client.submit` /
`frappe.model.workflow.apply_workflow` style actions gated by
`usePermission`. An unsaved-changes guard blocks in-app navigation
(`confirmDialog`) and tab close/reload (`beforeunload`).

```mermaid
flowchart TD
    A[Navigate to /:doctype/new or /:doctype/:name] --> B[useDocMeta doctype]
    B --> C{isNew?}
    C -- yes --> D[Seed values from field defaults via castDefault]
    C -- no --> E["get(doctype, name)"]
    D --> F[Render FormSection/DocField per field]
    E --> F
    F --> G{User edits a field}
    G --> H[dirty = true, unsaved-changes guard armed]
    H --> I[Click Save]
    I --> J{isNew?}
    J -- yes --> K[insert] --> L["router.replace /:doctype/:name"]
    J -- no --> M[set_value / save]
    F --> N[writePerm/deletePerm/submitPerm/cancelPerm via usePermission]
    N --> O[Show/hide Save, Delete, Submit, Cancel buttons accordingly]
```

## 6. Child table editing

`ChildTable.vue` renders a compact grid of the child doctype's "in list view"
columns (max 6) with inline controls (Check/Select/text/number/date), plus a
pencil-icon button per row that opens a `Dialog` rendering **every** real
field of that child row via `DocField.vue` — not just the visible columns.
`ChildTable.vue` and `DocField.vue` import each other (safe: only referenced
inside template render functions, not at module-evaluation time).

```mermaid
flowchart TD
    A[Table-fieldtype field renders ChildTable.vue] --> B[useDocMeta childDoctype]
    B --> C[columns = in_list_view fields, max 6]
    C --> D[Render row per array item with inline FormControls]
    D --> E[Click pencil icon on a row]
    E --> F[editingIndex = row index, Dialog opens]
    F --> G[allFields = every non-layout field of child doctype]
    G --> H[Render DocField per field inside Dialog]
    H --> I[Edit any field] --> J[setEditingField mutates the row object]
    D --> K[Click Add row] --> L[Push blankRow into modelValue array]
    D --> M[Click trash icon] --> N[Splice row out of modelValue array]
```

**Known limitation**: Link fields inside a child table are plain text (no
inline search-and-select) — an invalid linked name is only caught on save.

## 7. Permission checks

`data/permissions.js`'s `usePermission(doctype, docname, permType)` wraps
`frappe.client.has_permission` and is cached per `doctype:docname:permType`
key. This is used in two places:

```mermaid
flowchart LR
    A[DocTypeList.vue] --> B["usePermission(doctype, '', 'create')"]
    A --> C["usePermission(doctype, '', 'delete')"]
    B --> D[Show/hide New button]
    C --> E[Show/hide per-row delete action]

    F[DocTypeForm.vue] --> G["usePermission(doctype, name-or-'', write-or-create)"]
    F --> H["usePermission(doctype, name, 'delete')"]
    F --> I["usePermission(doctype, name, 'submit')"]
    F --> J["usePermission(doctype, name, 'cancel')"]
    G --> K[Save button + read-only form state]
    H --> L[Delete button]
    I --> M[Submit button]
    J --> N[Cancel button]
```

### What matches classic Frappe Desk

- **Record-level create/write/delete/submit/cancel** — real server-side
  permission checks (`has_permission`) gate every action button and the
  form's read-only state, exactly like Desk.

### What does NOT match classic Frappe Desk (confirmed gaps, 2026-08-28)

- **Field-level `permlevel`** — Frappe lets a DocType restrict individual
  fields to specific permission levels (e.g. an accountant-only field on a
  Sales Invoice that's hidden/read-only for a Sales user even though they can
  edit the rest of the document). `DocField.vue` has **no permlevel logic at
  all** — every field a user can see in the form is rendered and, if the
  doctype-level write permission passes, is editable. A user who lacks access
  to a specific high-permlevel field in Desk will see and be able to edit
  that same field here.
- **Workspace/module visibility by role** — Desk filters which workspaces a
  user sees in the sidebar/desk based on the `Workspace.roles` child table
  (a workspace can be restricted to specific roles even if `public: 1`).
  `data/workspace.js` only filters `public: 1` — **every public workspace
  is shown to every user regardless of role**, so a user could see a module
  shortcut in the sidebar for an area they have no doctype permissions in
  (clicking through would then fail at the list/form level, but the
  sidebar entry itself is not hidden the way Desk hides it).
- **Doctype-level plain "read" permission** — nothing pre-checks whether the
  current user can even *read* a doctype before attempting to load its list
  or a specific record. `usePermission` is only ever called with
  `create`/`write`/`delete`/`submit`/`cancel` — never `read`. In practice a
  user without read access hits a server-side `PermissionError` and sees
  this app's generic error state, rather than the doctype being cleanly
  hidden from navigation the way Desk would.

**Bottom line**: record-level action permissions are handled correctly and
match Desk. Field-level and navigation-level (workspace/module) permission
*visibility* do not yet match Desk — these are real gaps, not yet fixed.

## 8. Tree-doctype handling — known gap

Frappe doctypes with `is_tree: 1` (nested-set-model hierarchy, e.g. **Item
Group**, **Account**, **Warehouse**, **Employee**, **Cost Center**,
**Territory**, **Department**, **Sales Person**, **Task**, **Company** — 17
found on this site) get a dedicated hierarchical tree view in classic Desk
(expand/collapse, drag to reparent, "Add Child" from a node).

**This app has no equivalent.** `DocTypeList.vue` has no `is_tree` check
anywhere — a tree doctype falls through to the exact same flat-table list as
any ordinary doctype. Confirmed live on `Item Group`: it rendered as a plain
7-row table with **"Parent Item Group"** and **"Is Group"** shown as ordinary
text/number columns — no indentation, no expand/collapse, no hierarchy
visualization at all.

```mermaid
flowchart TD
    A["Navigate to /Item Group (is_tree=1)"] --> B[DocTypeList.vue: no is_tree check exists]
    B --> C[Falls through to the same flat get_list flow as any doctype]
    C --> D["Renders parent_item_group as a plain text column, not a tree"]
```

Not fixed yet — flagged here as a documented gap pending a decision on
whether/how to build a real tree component.

## 9. Dark mode

`data/theme.js` exposes a `theme` ref (`'light'`/`'dark'`) persisted to
`localStorage`, defaulting to `prefers-color-scheme` on first visit. Applied
eagerly in `main.js` (before mount, to avoid a flash) by setting
`document.documentElement.dataset.theme`. All colors are CSS variables
(`--ue-ink`, `--ue-canvas`, `--ue-surface`) redefined under
`:root[data-theme='dark']`, consumed via Tailwind tokens `fg`/`canvas`/`panel`.

```mermaid
flowchart LR
    A[App loads] --> B{localStorage theme set?}
    B -- yes --> C[Use stored value]
    B -- no --> D[Use prefers-color-scheme media query]
    C --> E[Set html data-theme attribute]
    D --> E
    E --> F[CSS variables resolve to light or dark values]
    G[Click sun/moon toggle] --> H[toggleTheme] --> I[Flip theme ref] --> J[Persist to localStorage] --> E
```

## 10. Command palette

Frappe-ui's own `<CommandPalette>` was broken (its template references an
unimported `<Dialog>`). Replaced with a custom `components/CommandPalette.vue`
built on `@headlessui/vue`'s `Combobox` directly, wrapped in a hand-rolled
`Teleport` + `Transition` modal shell. Triggered by `⌘K` or the Search button
in the topbar; searches doctypes via `frappe.desk.search.search_link` and
also lists recently-visited doctypes when the query is empty.

```mermaid
flowchart TD
    A["Press ⌘K or click Search"] --> B[paletteShow = true]
    B --> C{query empty?}
    C -- yes --> D[Show Recent doctypes group]
    C -- no --> E["search_link(doctype=DocType, txt=query)"]
    E --> F[Show Doctypes group]
    D --> G[Select an item]
    F --> G
    G --> H["router.push /:doctype"]
```

## 11. Company branding

`data/company.js` resolves the sidebar logo/name by preferring
`Website Settings.app_logo` over `Company.company_logo` (the latter is
commonly empty). If neither exists, or the resolved logo URL fails to load
(`@error` on the `<img>`), falls back to a generated initial-letter badge —
never shows a broken-image icon.

```mermaid
flowchart TD
    A[useCompany] --> B["get_value Global Defaults default_company"]
    B --> C["get_value Company: company_name, company_logo"]
    A --> D["get_value Website Settings: app_logo"]
    C --> E{app_logo present?}
    D --> E
    E -- yes --> F[state.logo = app_logo]
    E -- no --> G{company_logo present?}
    G -- yes --> H[state.logo = company_logo]
    G -- no --> I[state.logo = null]
    F --> J[AppShell renders img]
    H --> J
    I --> K[AppShell renders initial-letter badge]
    J --> L{img fires @error?}
    L -- yes --> K
```
