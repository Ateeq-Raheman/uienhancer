<template>
  <div v-if="ws.loading" class="flex flex-col gap-4">
    <div class="h-8 w-48 animate-pulse rounded-lg skeleton" />
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div v-for="i in 4" :key="i" class="h-20 animate-pulse rounded-2xl skeleton" />
    </div>
  </div>

  <div v-else-if="ws.error" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
    {{ ws.error.messages?.[0] || ws.error.message }}
  </div>

  <div v-else-if="!ws.doc">
    <slot name="empty" />
  </div>

  <div v-else class="max-w-[100rem]">
    <div class="mb-7 flex items-center gap-3.5">
      <div
        class="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-card"
        :class="colorFor(ws.doc.name).gradient"
      >
        <component :is="workspaceIcon(ws.doc.icon)" class="size-5" />
      </div>
      <h1 class="font-display text-2xl font-bold tracking-tight text-fg">{{ headerTitle }}</h1>
    </div>

    <div v-if="!runs.length" class="text-sm text-fg/45">
      This workspace has no shortcuts, links, or charts configured.
    </div>

    <div v-else class="flex flex-col gap-7">
      <template v-for="(run, i) in runs" :key="i">
        <div v-if="run.kind === 'header'" class="-mb-3 text-xs font-semibold uppercase tracking-wide text-fg/35">
          {{ run.text }}
        </div>

        <div v-else-if="run.kind === 'number_cards'" class="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6">
          <NumberCardTile v-for="(name, j) in run.items" :key="name" :name="name" :delay="j * 50" />
        </div>

        <div v-else-if="run.kind === 'chart'">
          <WorkspaceChart :name="run.name" />
        </div>

        <div v-else-if="run.kind === 'shortcuts'" class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          <component
            v-for="(s, j) in run.items"
            :key="s.label"
            :is="s.route.internal ? 'RouterLink' : 'a'"
            v-bind="s.route.internal ? { to: s.route.href } : { href: s.route.href, target: '_blank', rel: 'noopener' }"
            class="group animate-rise-in flex items-center gap-3 rounded-2xl border p-3.5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            :class="[colorFor(s.label).soft, colorFor(s.label).border]"
            :style="{ animationDelay: `${j * 50}ms` }"
          >
            <div
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white transition-transform duration-200 group-hover:scale-110"
              :class="colorFor(s.label).gradient"
            >
              <IconFileText class="size-4" />
            </div>
            <span class="truncate text-sm font-semibold text-fg/80">{{ s.label }}</span>
            <IconExternalLink v-if="!s.route.internal" class="ml-auto size-3.5 shrink-0 text-fg/20" />
          </component>
        </div>

        <div v-else-if="run.kind === 'cards'" class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div
            v-for="(group, j) in run.items"
            :key="group.title"
            class="animate-rise-in rounded-2xl border p-4 shadow-card"
            :class="[colorFor(group.title).soft, colorFor(group.title).border]"
            :style="{ animationDelay: `${j * 60}ms` }"
          >
            <div class="mb-3 flex items-center gap-2.5">
              <div
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white"
                :class="colorFor(group.title).gradient"
              >
                <IconFolder class="size-3.5" />
              </div>
              <div class="text-sm font-semibold text-fg/80">{{ group.title }}</div>
            </div>
            <div class="flex flex-col">
              <component
                v-for="l in group.links"
                :key="l.label"
                :is="l.route.internal ? 'RouterLink' : 'a'"
                v-bind="l.route.internal ? { to: l.route.href } : { href: l.route.href, target: '_blank', rel: 'noopener' }"
                class="flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-sm text-fg/60 transition hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/30 dark:hover:text-blue-300"
              >
                {{ l.label }}
                <IconExternalLink v-if="!l.route.internal" class="size-3 text-fg/20" />
              </component>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent } from 'vue'
import { useWorkspace } from '@/data/workspace'
import { workspaceIcon } from '@/data/workspaceIcons'
import { colorFor } from '@/data/colors'
import NumberCardTile from './NumberCardTile.vue'

// AxisChart (frappe-ui) pulls in the full echarts library, which is by far
// the single biggest chunk in this app (~1MB, most of it echarts). Most
// workspace pages have zero chart blocks, so a static import was making
// every page pay for a library it never used. Loading it only when a page
// actually renders a chart keeps that weight out of the common path.
const WorkspaceChart = defineAsyncComponent({
  loader: () => import('./WorkspaceChart.vue'),
  loadingComponent: {
    template: `<div class="h-[220px] animate-pulse rounded-2xl skeleton" />`,
  },
  delay: 0,
})

import IconFileText from '~icons/lucide/file-text'
import IconFolder from '~icons/lucide/folder'
import IconExternalLink from '~icons/lucide/external-link'

const props = defineProps({ name: { type: String, required: true } })
const ws = useWorkspace(props.name)

// The "Home" workspace's own title is literally "Home" — showing it as the
// page heading directly under a breadcrumb that already just says "Home"
// reads as the same word twice. A time-of-day greeting instead is both less
// redundant and a nicer landing moment; every other workspace still shows
// its real title (breadcrumb there is "Home > Selling", title "Selling" —
// no duplication).
const headerTitle = computed(() => {
  if (props.name !== 'Home') return ws.doc?.title
  const hour = new Date().getHours()
  // Plain `hour < 12` bucketed the middle of the night (e.g. 4am) into
  // "Good morning" — added a late-night range so early hours read as an
  // extension of the evening instead.
  const greeting =
    hour < 5 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return `${greeting}, ${(getCookie('full_name') || 'there').split(' ')[0]}`
})

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : ''
}

function resolveRoute(type, linkTo, url) {
  if (type === 'URL' && url) return { internal: false, href: url }
  if (type === 'DocType' && linkTo) return { internal: true, href: `/${linkTo}` }
  if (type === 'Page' && linkTo) return { internal: false, href: `/app/${linkTo}` }
  if (type === 'Report' && linkTo) return { internal: false, href: `/app/query-report/${encodeURIComponent(linkTo)}` }
  if (type === 'Dashboard' && linkTo) {
    return { internal: false, href: `/app/dashboard-view/${encodeURIComponent(linkTo)}` }
  }
  return { internal: false, href: '/app' }
}

const contentBlocks = computed(() => {
  if (!ws.doc) return []
  try {
    return JSON.parse(ws.doc.content || '[]')
  } catch {
    return []
  }
})

const shortcutByLabel = computed(() =>
  Object.fromEntries((ws.doc?.shortcuts || []).map((s) => [s.label, s])),
)

const cardGroupByLabel = computed(() => {
  const groups = {}
  let current = null
  for (const l of ws.doc?.links || []) {
    if (l.hidden) continue
    if (l.type === 'Card Break') {
      current = { title: l.label, links: [] }
      groups[l.label] = current
    } else if (l.type === 'Link' && current) {
      current.links.push({ label: l.label, route: resolveRoute(l.link_type, l.link_to) })
    }
  }
  return groups
})

// Group consecutive same-kind content blocks into visual "runs" (rows of cards, a chart, etc.)
const runs = computed(() => {
  const result = []
  for (const block of contentBlocks.value) {
    const type = block.type
    if (type === 'spacer' || type === 'onboarding') continue

    if (type === 'header') {
      const text = (block.data?.text || '').replace(/<[^>]+>/g, '').trim()
      if (text) result.push({ kind: 'header', text })
      continue
    }

    const last = result[result.length - 1]

    if (type === 'shortcut') {
      const s = shortcutByLabel.value[block.data?.shortcut_name]
      if (!s || s.hidden) continue
      const item = { label: s.label || s.link_to, route: resolveRoute(s.type, s.link_to, s.url) }
      if (last?.kind === 'shortcuts') last.items.push(item)
      else result.push({ kind: 'shortcuts', items: [item] })
    } else if (type === 'number_card') {
      const cardName = block.data?.number_card_name
      if (!cardName) continue
      if (last?.kind === 'number_cards') last.items.push(cardName)
      else result.push({ kind: 'number_cards', items: [cardName] })
    } else if (type === 'chart') {
      const chartName = block.data?.chart_name
      if (chartName) result.push({ kind: 'chart', name: chartName })
    } else if (type === 'card') {
      const group = cardGroupByLabel.value[block.data?.card_name]
      if (!group || !group.links.length) continue
      if (last?.kind === 'cards') last.items.push(group)
      else result.push({ kind: 'cards', items: [group] })
    }
  }
  return result
})
</script>
