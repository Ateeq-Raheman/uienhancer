<template>
  <WorkspaceView name="Home">
    <template #empty>
      <div class="max-w-3xl">
        <h1 class="font-display text-2xl font-bold tracking-tight text-fg">{{ greeting }}</h1>
        <p class="mt-1 text-sm text-fg/50">
          This dashboard is served by the UI Enhancer app, talking to this site over
          Frappe's REST API.
        </p>

        <div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          <RouterLink
            v-for="(stat, i) in stats"
            :key="stat.label"
            :to="`/${stat.doctype}`"
            class="group animate-rise-in rounded-2xl border p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            :class="[colorFor(stat.label).soft, colorFor(stat.label).border]"
            :style="{ animationDelay: `${i * 60}ms` }"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white transition-transform duration-200 group-hover:scale-110"
              :class="colorFor(stat.label).gradient"
            >
              <component :is="stat.icon" class="size-5" />
            </div>
            <div class="mt-3 font-display text-2xl font-bold text-fg">
              <span v-if="stat.resource.loading" class="inline-block h-7 w-10 animate-pulse rounded skeleton" />
              <span v-else-if="stat.resource.error">&mdash;</span>
              <span v-else>{{ stat.resource.data }}</span>
            </div>
            <div class="mt-1 text-sm text-fg/45">{{ stat.label }}</div>
          </RouterLink>
        </div>
      </div>
    </template>
  </WorkspaceView>
</template>

<script setup>
import { createResource } from 'frappe-ui'
import WorkspaceView from '@/components/WorkspaceView.vue'
import { colorFor } from '@/data/colors'
import LucideUsers from '~icons/lucide/users'
import LucideCheckSquare from '~icons/lucide/check-square'

const hour = new Date().getHours()
const greeting =
  hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

const stats = [
  {
    label: 'Users',
    doctype: 'User',
    icon: LucideUsers,
    resource: createResource({
      url: 'frappe.client.get_count',
      params: { doctype: 'User' },
      auto: true,
    }),
  },
  {
    label: 'Open ToDos',
    doctype: 'ToDo',
    icon: LucideCheckSquare,
    resource: createResource({
      url: 'frappe.client.get_count',
      params: { doctype: 'ToDo', filters: { status: 'Open' } },
      auto: true,
    }),
  },
]
</script>
