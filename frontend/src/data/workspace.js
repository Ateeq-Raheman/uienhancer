import { reactive } from 'vue'
import { call } from 'frappe-ui'

const listState = reactive({ loading: true, error: null, all: [] })
let listLoaded = false

export function useWorkspaceList() {
  if (!listLoaded) {
    listLoaded = true
    call('frappe.client.get_list', {
      doctype: 'Workspace',
      filters: { public: 1 },
      fields: ['name', 'title', 'icon', 'module', 'parent_page'],
      order_by: 'sequence_id asc',
      limit_page_length: 0,
    })
      .then((rows) => {
        listState.all = rows
        listState.loading = false
      })
      .catch((error) => {
        listState.error = error
        listState.loading = false
      })
  }
  return listState
}

export function topLevelWorkspaces(listState) {
  return listState.all.filter((r) => !r.parent_page)
}

const workspaceCache = reactive({})

export function useWorkspace(name) {
  if (!workspaceCache[name]) {
    const state = reactive({ loading: true, error: null, doc: null })
    workspaceCache[name] = state

    call('frappe.client.get', { doctype: 'Workspace', name })
      .then((doc) => {
        state.doc = doc
        state.loading = false
      })
      .catch((error) => {
        // a missing workspace (e.g. no "Home" workspace on a vanilla site) is
        // not an error state — just render the fallback content
        if (error?.exc_type !== 'DoesNotExistError') {
          state.error = error
        }
        state.loading = false
      })
  }
  return workspaceCache[name]
}
