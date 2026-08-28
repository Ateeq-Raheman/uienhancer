import { reactive } from 'vue'
import { call } from 'frappe-ui'

const LAYOUT_FIELDTYPES = [
  'Section Break',
  'Column Break',
  'Tab Break',
  'Fold',
  'Heading',
]

const metaCache = reactive({})

export function useDocMeta(doctype) {
  if (!metaCache[doctype]) {
    const state = reactive({
      loading: true,
      error: null,
      doc: null,
      fields: [],
      childMeta: {},
    })
    metaCache[doctype] = state

    call('frappe.desk.form.load.getdoctype', { doctype, with_parent: 1 })
      .then((data) => {
        // `with_parent: 1` returns a bundle of related doctypes (the
        // requested one plus every child-table doctype it references), and
        // we previously assumed the requested doctype was always docs[0].
        // It isn't reliably — fetching a *child* doctype's own meta this
        // way (e.g. for inline child-table editing) can come back with an
        // unrelated doctype first, silently handing every caller the wrong
        // fields. Find the actual match by name instead of trusting order.
        const main = data.docs.find((d) => d.name === doctype) || data.docs[0]
        state.doc = main
        state.fields = main.fields || []
        for (const child of data.docs) {
          if (child !== main) state.childMeta[child.name] = child
        }
        state.loading = false
      })
      .catch((error) => {
        state.error = error
        state.loading = false
      })
  }
  return metaCache[doctype]
}

export function isLayoutField(df) {
  return LAYOUT_FIELDTYPES.includes(df.fieldtype)
}

// Fieldtypes that can't be requested as plain list-view columns: child
// tables aren't real SQL columns (get_list errors on them), and Password
// fields are blocked from get_list by Frappe's own permission layer.
const NON_LIST_FIELDTYPES = ['Table', 'Table MultiSelect', 'Password']

export function listViewFields(meta) {
  const isListable = (df) => !isLayoutField(df) && !NON_LIST_FIELDTYPES.includes(df.fieldtype)
  const inList = meta.fields.filter((df) => df.in_list_view && isListable(df))
  const chosen = inList.length ? inList : meta.fields.filter(isListable).slice(0, 4)
  const seen = new Set()
  const columns = []
  for (const df of chosen) {
    if (seen.has(df.fieldname)) continue
    seen.add(df.fieldname)
    columns.push({ fieldname: df.fieldname, label: df.label || df.fieldname })
  }
  return columns
}
