const SKIP_FIELDTYPES = ['Fold', 'Heading', 'Button', 'HTML']

const NUMERIC_FIELDTYPES = ['Int', 'Float', 'Currency', 'Percent']

// Frappe metadata stores Check/Int/Float defaults as strings (e.g. "0"). Left
// as-is, an unticked checkbox's "0" round-trips to the server as a non-empty
// (truthy) Python string, which can flip `if self.some_checkbox:` validation
// checks on even though the field was never set. Cast by fieldtype so new
// records start with real numbers, matching what the server would store.
export function castDefault(df) {
  if (df.fieldtype === 'Check') return Number(df.default) ? 1 : 0
  if (NUMERIC_FIELDTYPES.includes(df.fieldtype)) return Number(df.default ?? 0) || 0
  return df.default ?? null
}

export function buildFormLayout(fields) {
  const tabs = []
  let currentTab, currentSection, currentColumn

  function newTab(label) {
    currentTab = { label, sections: [] }
    tabs.push(currentTab)
    newSection(null)
  }

  function newSection(df) {
    currentSection = {
      label: df?.label || null,
      collapsible: !!df?.collapsible,
      description: df?.description || null,
      columns: [],
    }
    currentTab.sections.push(currentSection)
    newColumn()
  }

  function newColumn() {
    currentColumn = { fields: [] }
    currentSection.columns.push(currentColumn)
  }

  newTab(null)

  for (const df of fields) {
    if (df.hidden) continue
    if (df.fieldtype === 'Tab Break') {
      newTab(df.label || null)
    } else if (df.fieldtype === 'Section Break') {
      newSection(df)
    } else if (df.fieldtype === 'Column Break') {
      newColumn()
    } else if (SKIP_FIELDTYPES.includes(df.fieldtype)) {
      continue
    } else {
      currentColumn.fields.push(df)
    }
  }

  for (const tab of tabs) {
    tab.sections = tab.sections
      .map((s) => ({ ...s, columns: s.columns.filter((c) => c.fields.length) }))
      .filter((s) => s.columns.length)
  }
  return tabs.filter((t) => t.sections.length)
}
