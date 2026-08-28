const GREEN = ['open', 'active', 'enabled', 'yes', 'approved', 'success', 'completed', 'paid', 'submitted']
const RED = ['disabled', 'cancelled', 'canceled', 'closed', 'rejected', 'failed', 'overdue', 'no', 'inactive']
const ORANGE = ['pending', 'draft', 'partly paid', 'overdue', 'on hold', 'in process']
const BLUE = ['completed', 'to bill', 'to deliver']

export function badgeTheme(value) {
  const v = String(value ?? '').toLowerCase().trim()
  if (!v) return 'gray'
  if (GREEN.includes(v)) return 'green'
  if (RED.includes(v)) return 'red'
  if (ORANGE.includes(v)) return 'orange'
  if (BLUE.includes(v)) return 'blue'
  return 'gray'
}

export function isBadgeField(df) {
  return df.fieldtype === 'Select' || df.fieldname === 'status' || df.fieldname === 'docstatus'
}
