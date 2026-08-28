import { reactive } from 'vue'
import { call } from 'frappe-ui'

const permissionCache = reactive({})

export function usePermission(doctype, docname, permType) {
  const key = `${doctype}:${docname || ''}:${permType}`
  if (!permissionCache[key]) {
    const state = reactive({ loading: true, allowed: false })
    permissionCache[key] = state

    call('frappe.client.has_permission', {
      doctype,
      docname: docname || '',
      perm_type: permType,
    })
      .then((res) => {
        state.allowed = !!res.has_permission
        state.loading = false
      })
      .catch(() => {
        state.allowed = false
        state.loading = false
      })
  }
  return permissionCache[key]
}
