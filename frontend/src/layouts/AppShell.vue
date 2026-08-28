<template>
  <div class="flex h-screen w-screen overflow-hidden bg-canvas text-fg">
    <!-- Mobile/tablet backdrop: click to close the drawer sidebar below md. -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-30 bg-ink/40 md:hidden"
      @click="sidebarOpen = false"
    />

    <aside
      class="fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 -translate-x-full flex-col justify-between border-r border-[#523D35] bg-[#223030] transition-transform duration-200 md:static md:translate-x-0"
      :class="{ 'translate-x-0': sidebarOpen }"
    >
      <div class="flex min-h-0 flex-1 flex-col">
        <div class="flex items-center gap-2.5 px-4 py-5">
          <img
            v-if="company.logo && !logoFailed"
            :src="company.logo"
            :alt="brandName"
            class="h-8 w-8 shrink-0 rounded-xl border border-[#523D35] object-contain shadow-premium-sm"
            @error="logoFailed = true"
          />
          <div
            v-else
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#523D35] bg-[#959D90] text-sm font-bold text-white shadow-premium-sm"
          >
            {{ brandName.slice(0, 1).toUpperCase() }}
          </div>
          <span class="truncate font-display text-base font-semibold tracking-tight text-white">{{ brandName }}</span>
          <button
            class="ml-auto shrink-0 rounded-lg p-1.5 text-white/40 hover:bg-white/10 hover:text-white md:hidden"
            @click="sidebarOpen = false"
          >
            <LucideX class="size-4" />
          </button>
        </div>

        <div class="px-3">
          <Link
            doctype="DocType"
            placeholder="Jump to a doctype…"
            variant="outline"
            :filters="{ istable: 0 }"
            :model-value="null"
            @update:model-value="goToDoctype"
          />
        </div>

        <nav class="mt-4 flex flex-col gap-0.5 px-3">
          <RouterLink
            v-for="item in navItems"
            :key="item.name"
            :to="item.to"
            class="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium text-white/60 transition-all hover:bg-white/10 hover:text-white"
            active-class="!bg-white/10 !text-[#959D90] shadow-sm"
          >
            <LucideHome class="size-4" />
            {{ item.label }}
          </RouterLink>
        </nav>

        <div class="mt-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-3">
          <div v-if="modules.length" class="flex flex-col gap-0.5">
            <div class="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wide text-white/35">
              Modules
            </div>
            <RouterLink
              v-for="m in modules"
              :key="m.name"
              :to="`/workspace/${m.name}`"
              class="flex items-center gap-2 truncate rounded-lg px-2.5 py-1.5 text-sm font-medium text-white/60 transition-all hover:bg-white/10 hover:text-white"
              active-class="!bg-white/10 !text-[#959D90] shadow-sm"
            >
              <component :is="workspaceIcon(m.icon)" class="size-4 shrink-0" />
              <span class="truncate">{{ m.title }}</span>
            </RouterLink>
          </div>

          <div v-if="recentDoctypes.length" class="flex flex-col gap-0.5">
            <div class="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wide text-white/35">
              Recent
            </div>
            <RouterLink
              v-for="dt in recentDoctypes"
              :key="dt"
              :to="`/${dt}`"
              class="flex items-center gap-2 truncate rounded-lg px-2.5 py-1.5 text-sm font-medium text-white/60 transition-all hover:bg-white/10 hover:text-white"
              active-class="!bg-white/10 !text-[#959D90] shadow-sm"
            >
              <LucideFileText class="size-4 shrink-0 text-white/30" />
              <span class="truncate">{{ dt }}</span>
            </RouterLink>
          </div>
        </div>
      </div>

      <a
        href="/app"
        class="flex items-center gap-2 border-t border-white/10 px-4 py-3 text-xs font-medium text-white/45 transition hover:bg-white/10 hover:text-white"
      >
        <LucideLayoutGrid class="size-3.5" />
        Switch to classic Desk
      </a>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="flex h-16 shrink-0 items-center justify-between border-b border-ink/8 bg-canvas px-6"
      >
        <div class="flex min-w-0 items-center gap-2">
          <button
            class="shrink-0 rounded-lg p-1.5 text-fg/50 hover:bg-ink/5 hover:text-fg md:hidden"
            @click="sidebarOpen = true"
          >
            <LucideMenu class="size-5" />
          </button>
          <nav class="flex min-w-0 items-center gap-1.5 overflow-x-auto text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <template v-for="(crumb, i) in breadcrumbs" :key="i">
              <RouterLink
                v-if="crumb.to"
                :to="crumb.to"
                class="shrink-0 whitespace-nowrap text-fg/45 transition hover:text-fg"
              >
                {{ crumb.label }}
              </RouterLink>
              <span v-else class="max-w-xs shrink-0 truncate font-display font-semibold text-fg">{{ crumb.label }}</span>
              <LucideChevronRight v-if="i < breadcrumbs.length - 1" class="size-3.5 shrink-0 text-fg/20" />
            </template>
          </nav>
        </div>

        <div class="flex shrink-0 items-center gap-3">
          <button
            class="flex items-center gap-2 rounded-full border border-ink/10 bg-panel px-2.5 py-1.5 text-xs font-medium text-fg/50 shadow-sm transition hover:border-blue-300 hover:text-blue-600 sm:px-3"
            @click="paletteShow = true"
          >
            <LucideSearch class="size-3.5" />
            <span class="hidden sm:inline">Search</span>
            <kbd class="hidden rounded border border-ink/10 bg-ink/5 px-1 font-sans text-[10px] text-fg/40 sm:inline">⌘K</kbd>
          </button>

          <button
            class="shrink-0 rounded-full p-2 text-fg/50 transition hover:bg-ink/5 hover:text-fg"
            :title="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="toggleTheme"
          >
            <LucideSun v-if="theme === 'dark'" class="size-4" />
            <LucideMoon v-else class="size-4" />
          </button>

          <Dropdown :options="userMenuOptions">
            <template #trigger="{ open }">
              <button
                class="flex items-center gap-2 rounded-full px-1.5 py-1 transition hover:bg-ink/5"
                :class="{ 'bg-ink/5': open }"
              >
                <Avatar :label="fullName" :image="userImage" size="sm" />
                <span class="hidden text-sm font-medium text-fg/80 sm:inline">{{ fullName }}</span>
                <LucideChevronDown class="size-3.5 text-fg/30" />
              </button>
            </template>
          </Dropdown>
        </div>
      </header>
      <main class="min-w-0 flex-1 overflow-y-auto bg-canvas p-4 sm:p-6">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="route.path" />
          </Transition>
        </RouterView>
      </main>
    </div>

    <CommandPalette
      v-model:show="paletteShow"
      v-model:search-query="paletteQuery"
      :groups="paletteGroups"
      @select="onPaletteSelect"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Avatar, Dropdown, call, debounce } from 'frappe-ui'
import { Link } from 'frappe-ui/frappe'
import CommandPalette from '@/components/CommandPalette.vue'
import { recentDoctypes } from '@/data/recent'
import { useWorkspaceList, topLevelWorkspaces } from '@/data/workspace'
import { workspaceIcon } from '@/data/workspaceIcons'
import { theme, toggleTheme } from '@/data/theme'
import { useCompany } from '@/data/company'

const route = useRoute()
const router = useRouter()

// Mobile/tablet: sidebar becomes an off-canvas drawer below the `md`
// breakpoint (see the `aside` classes) instead of the always-visible column
// it is on desktop. Close it automatically on navigation so it doesn't stay
// open over the new page.
const sidebarOpen = ref(false)
watch(() => route.path, () => (sidebarOpen.value = false))

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : ''
}

const fullName = computed(() => getCookie('full_name') || getCookie('user_id') || 'User')
const userId = computed(() => getCookie('user_id'))
const userImage = computed(() => getCookie('user_image'))

const navItems = [{ name: 'home', label: 'Home', to: '/' }]

const company = useCompany()
// A configured logo path can point at a file that's missing/moved on disk
// (confirmed on this site: the File record exists and is marked public, but
// the actual file isn't there — a 500, not a 404, so we can't tell in
// advance). Falling back to the initial-letter badge on load failure means
// a broken logo never shows as a broken-image icon in the sidebar.
const logoFailed = ref(false)
const brandName = computed(() => company.name || 'UI Enhancer')

const workspaceList = useWorkspaceList()
const modules = computed(() =>
  topLevelWorkspaces(workspaceList).filter((m) => m.name !== 'Home'),
)

const breadcrumbs = computed(() => {
  const crumbs = [{ label: 'Home', to: '/' }]
  if (route.name === 'Workspace') {
    crumbs.push({ label: route.params.name, to: null })
    return crumbs
  }
  if (route.params.doctype) {
    crumbs.push({ label: route.params.doctype, to: `/${route.params.doctype}` })
  }
  if (route.name === 'DocTypeNew') {
    crumbs.push({ label: 'New', to: null })
  } else if (route.params.name) {
    crumbs.push({ label: route.params.name, to: null })
  }
  return crumbs
})

function goToDoctype(doctype) {
  if (doctype) router.push(`/${doctype}`)
}

const userMenuOptions = computed(() => [
  {
    label: 'My profile',
    onClick: () => router.push(`/User/${encodeURIComponent(userId.value)}`),
  },
  { label: 'Account settings', onClick: () => window.open('/app/user-profile', '_blank') },
  { label: 'Switch to classic Desk', onClick: () => (window.location.href = '/app') },
  { label: 'Log out', theme: 'red', onClick: logout },
])

async function logout() {
  await call('logout')
  window.location.href = '/login'
}

// --- Command palette (⌘K) ---
const paletteShow = ref(false)
const paletteQuery = ref('')
const doctypeResults = ref([])

const searchDoctypes = debounce(async (txt) => {
  doctypeResults.value = await call('frappe.desk.search.search_link', {
    doctype: 'DocType',
    txt,
    filters: { istable: 0 },
  })
}, 300)

watch(paletteShow, (show) => {
  if (show) searchDoctypes(paletteQuery.value)
})
watch(paletteQuery, (q) => searchDoctypes(q))

const paletteGroups = computed(() => {
  const groups = []
  if (!paletteQuery.value && recentDoctypes.length) {
    groups.push({
      title: 'Recent',
      items: recentDoctypes.map((dt) => ({ name: dt, title: dt, route: `/${dt}` })),
    })
  }
  groups.push({
    title: 'Doctypes',
    items: doctypeResults.value.map((d) => ({
      name: d.value,
      title: d.description || d.value,
      description: d.value,
      route: `/${d.value}`,
    })),
  })
  return groups.filter((g) => g.items.length)
})

function onPaletteSelect(item) {
  if (item?.route) router.push(item.route)
}
</script>
