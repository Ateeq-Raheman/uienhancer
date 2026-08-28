import { reactive } from 'vue'
import { call } from 'frappe-ui'

function safeParseJSON(str) {
  try {
    return JSON.parse(str)
  } catch {
    return null
  }
}

const numberCardCache = reactive({})

export function useNumberCard(name) {
  if (!numberCardCache[name]) {
    const state = reactive({ loading: true, error: null, value: null, label: name })
    numberCardCache[name] = state

    call('frappe.client.get', { doctype: 'Number Card', name })
      .then((doc) => {
        state.label = doc.label || doc.name
        const filters = safeParseJSON(doc.filters_json) || []
        return call('frappe.desk.doctype.number_card.number_card.get_result', {
          doc,
          filters,
        })
      })
      .then((value) => {
        state.value = value
        state.loading = false
      })
      .catch((error) => {
        state.error = error
        state.loading = false
      })
  }
  return numberCardCache[name]
}

const chartCache = reactive({})

export function useDashboardChart(name) {
  if (!chartCache[name]) {
    const state = reactive({
      loading: true,
      error: null,
      unsupported: false,
      label: name,
      chartType: 'line',
      axisConfig: null,
    })
    chartCache[name] = state

    call('frappe.client.get', { doctype: 'Dashboard Chart', name })
      .then((doc) => {
        state.label = doc.chart_name || doc.name
        if (doc.report_name || doc.chart_type === 'Group By' || doc.type === 'Heatmap') {
          state.unsupported = true
          state.loading = false
          return null
        }
        state.chartType = doc.type === 'Bar' ? 'bar' : 'line'
        return call('frappe.desk.doctype.dashboard_chart.dashboard_chart.get', {
          chart_name: name,
        })
      })
      .then((res) => {
        if (!res) return
        state.axisConfig = {
          data: res.labels.map((label, i) => ({
            label,
            ...Object.fromEntries(res.datasets.map((ds) => [ds.name, ds.values[i]])),
          })),
          title: state.label,
          xAxis: { key: 'label', type: 'category' },
          yAxis: {},
          series: res.datasets.map((ds) => ({ name: ds.name, type: state.chartType })),
        }
        state.loading = false
      })
      .catch((error) => {
        state.error = error
        state.loading = false
        state.unsupported = true
      })
  }
  return chartCache[name]
}
