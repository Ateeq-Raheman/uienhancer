import { reactive } from 'vue'
import { call } from 'frappe-ui'

const state = reactive({ loading: true, name: null, logo: null })
let loaded = false

// The sidebar should identify the actual business running this site, not
// this app's own name. Name comes from the default Company; the logo image
// is preferred from Website Settings.app_logo (the site's actual configured
// branding image — e.g. what shows in the website navbar) and only falls
// back to Company.company_logo if that's unset, since a Company record
// commonly has no logo of its own even when the site is fully branded.
export function useCompany() {
  if (!loaded) {
    loaded = true

    const companyName = call('frappe.client.get_value', {
      doctype: 'Global Defaults',
      fieldname: 'default_company',
    })
      .then((res) => res?.default_company || null)
      .then((name) => {
        if (!name) return null
        return call('frappe.client.get_value', {
          doctype: 'Company',
          filters: { name },
          fieldname: ['company_name', 'company_logo'],
        })
      })
      .catch(() => null)

    const websiteLogo = call('frappe.client.get_value', {
      doctype: 'Website Settings',
      fieldname: 'app_logo',
    })
      .then((res) => res?.app_logo || null)
      .catch(() => null)

    Promise.all([companyName, websiteLogo])
      .then(([company, appLogo]) => {
        state.name = company?.company_name || null
        state.logo = appLogo || company?.company_logo || null
      })
      .finally(() => {
        state.loading = false
      })
  }
  return state
}
