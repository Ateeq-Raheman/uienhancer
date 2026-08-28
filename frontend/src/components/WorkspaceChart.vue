<template>
  <div class="animate-rise-in rounded-2xl border border-ink/10 bg-panel p-4 shadow-card">
    <div v-if="chart.loading" class="h-52 animate-pulse rounded-xl skeleton" />
    <div
      v-else-if="chart.unsupported || chart.error || !chart.axisConfig"
      class="flex h-52 flex-col items-center justify-center gap-2 text-fg/30"
    >
      <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-400 dark:bg-blue-900/40 dark:text-blue-300">
        <IconTrendingUp class="size-5" />
      </div>
      <span class="text-sm font-semibold text-fg/50">{{ chart.label }}</span>
      <span class="text-xs">Chart preview unavailable in this view</span>
    </div>
    <AxisChart v-else :config="chart.axisConfig" />
  </div>
</template>

<script setup>
import { AxisChart } from 'frappe-ui'
import { useDashboardChart } from '@/data/workspaceWidgets'
import IconTrendingUp from '~icons/lucide/trending-up'

const props = defineProps({ name: { type: String, required: true } })
const chart = useDashboardChart(props.name)
</script>
