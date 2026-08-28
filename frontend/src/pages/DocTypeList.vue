<template>
  <div>
    <div class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="font-display text-xl font-bold tracking-tight text-fg">{{ doctype }}</h1>
        <p class="text-sm text-fg/45">{{ list.data?.length || 0 }} shown</p>
      </div>
      <div class="flex items-center gap-2">
        <FormControl
          type="text"
          variant="outline"
          placeholder="Search by name…"
          v-model="search"
          @keyup.enter="applySearch"
        />
        <Dropdown :options="sortOptions">
          <template #trigger="{ open }">
            <Button :active="open">
              <template #prefix><LucideArrowUpDown class="size-4" /></template>
              Sort
            </Button>
          </template>
        </Dropdown>
        <RouterLink v-if="canCreate.allowed" :to="`/${doctype}/new`">
          <Button
            variant="solid"
            class="!border !border-blue-800/40 !bg-gradient-to-b !from-blue-500 !via-blue-600 !to-blue-800 shadow-premium-sm transition hover:brightness-110 active:scale-95"
          >
            <template #prefix><LucidePlus class="size-4" /></template>
            New
          </Button>
        </RouterLink>
      </div>
    </div>

    <div v-if="meta.error" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
      {{ meta.error.messages?.[0] || meta.error.message }}
    </div>

    <div v-else class="overflow-hidden rounded-2xl border border-ink/10 bg-panel shadow-card">
      <div v-if="meta.loading || list.list.loading" class="flex flex-col gap-2 p-4">
        <div v-for="i in 6" :key="i" class="h-9 animate-pulse rounded-lg skeleton" :style="{ animationDelay: `${i * 40}ms` }" />
      </div>

      <div v-else-if="list.list.error" class="p-6 text-center text-sm text-red-600">
        {{ list.list.error.messages?.[0] || "You don't have permission to view this list." }}
      </div>

      <div v-else-if="!list.data?.length" class="flex flex-col items-center gap-2 p-12 text-center text-sm text-fg/40">
        <div class="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-400 dark:bg-blue-900/40 dark:text-blue-300">
          <LucideInbox class="size-5" />
        </div>
        No records found
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-ink/5 text-left text-[11px] font-semibold uppercase tracking-wide text-fg/35">
              <th v-for="col in columns" :key="col.fieldname" class="whitespace-nowrap px-4 py-3">
                {{ col.label }}
              </th>
              <th class="w-10 px-2 py-3"></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, i) in list.data"
              :key="row.name"
              class="group animate-fade-in cursor-pointer border-b border-ink/5 transition-colors last:border-0 hover:bg-blue-50/50 dark:hover:bg-blue-900/20"
              :style="{ animationDelay: `${Math.min(i, 12) * 25}ms` }"
              @click="router.push(`/${doctype}/${encodeURIComponent(row.name)}`)"
            >
              <td v-for="col in columns" :key="col.fieldname" class="whitespace-nowrap px-4 py-3">
                <span v-if="col.fieldname === 'name'" class="flex items-center gap-2 font-medium text-fg">
                  <div
                    class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-semibold text-white"
                    :class="colorFor(row.name).gradient"
                  >
                    {{ String(row.name).slice(0, 1).toUpperCase() }}
                  </div>
                  {{ row.name }}
                </span>
                <span
                  v-else-if="col.isBadge"
                  class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
                  :class="badgeClass(row[col.fieldname])"
                >
                  {{ row[col.fieldname] ?? '—' }}
                </span>
                <span v-else class="text-fg/65">{{ row[col.fieldname] ?? '—' }}</span>
              </td>
              <td class="px-2 py-3 text-right" @click.stop>
                <Dropdown :options="rowActions(row)">
                  <template #trigger="{ open }">
                    <Button variant="ghost" :active="open" class="opacity-0 group-hover:opacity-100">
                      <template #icon><LucideMoreHorizontal class="size-4" /></template>
                    </Button>
                  </template>
                </Dropdown>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="mt-3 flex justify-end gap-2" v-if="list.data?.length">
      <Button :disabled="!list.hasPreviousPage" @click="list.previous()">Previous</Button>
      <Button :disabled="!list.hasNextPage" @click="list.next()">Next</Button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createListResource, FormControl, Button, Dropdown, toast, confirmDialog } from 'frappe-ui'
import { useDocMeta, listViewFields } from '@/data/meta'
import { badgeTheme, isBadgeField } from '@/data/badge'
import { pushRecentDoctype } from '@/data/recent'
import { usePermission } from '@/data/permissions'
import { colorFor } from '@/data/colors'

const route = useRoute()
const router = useRouter()
const doctype = route.params.doctype

onMounted(() => pushRecentDoctype(doctype))

const meta = useDocMeta(doctype)
const canCreate = usePermission(doctype, '', 'create')
const canDelete = usePermission(doctype, '', 'delete')
const search = ref('')
const orderBy = ref('modified desc')

const BADGE_CLASS = {
  green: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  orange: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  gray: 'bg-ink/5 text-fg/55',
}

function badgeClass(value) {
  return BADGE_CLASS[badgeTheme(value)]
}

const columns = computed(() => {
  const cols = listViewFields(meta)
  const fieldMeta = Object.fromEntries(meta.fields.map((f) => [f.fieldname, f]))
  return [
    { fieldname: 'name', label: 'ID', isBadge: false },
    ...cols.map((c) => ({ ...c, isBadge: isBadgeField(fieldMeta[c.fieldname] || {}) })),
  ]
})

const sortableFields = computed(() => [{ fieldname: 'modified', label: 'Last modified' }, ...listViewFields(meta)])

const sortOptions = computed(() =>
  sortableFields.value.flatMap((f) => [
    {
      label: `${f.label} (newest first)`,
      onClick: () => setSort(`${f.fieldname} desc`),
    },
    {
      label: `${f.label} (oldest first)`,
      onClick: () => setSort(`${f.fieldname} asc`),
    },
  ]),
)

function setSort(value) {
  orderBy.value = value
  list.orderBy = value
  list.reload()
}

function rowActions(row) {
  const actions = [
    { label: 'Open', onClick: () => router.push(`/${doctype}/${encodeURIComponent(row.name)}`) },
  ]
  if (canDelete.allowed) {
    actions.push({
      label: 'Delete',
      theme: 'red',
      onClick: () => {
        confirmDialog({
          title: 'Delete record',
          message: `Delete ${doctype} "${row.name}"? This can't be undone.`,
          onConfirm: async ({ hideDialog }) => {
            try {
              await list.delete.submit(row.name)
              toast.success(`${doctype} deleted`)
            } catch (error) {
              toast.error(error?.messages?.[0] || error?.message || 'Could not delete this record')
            } finally {
              hideDialog()
            }
          },
        })
      },
    })
  }
  return actions
}

const list = createListResource({
  doctype,
  fields: ['name'],
  orderBy: orderBy.value,
  pageLength: 20,
  auto: false,
})

// A plain watch (not watchEffect) is required here: list.reload() synchronously
// reads list.fields/filters/orderBy/etc while building its request params, and
// watchEffect tracks every reactive read during its whole run — including ones
// happening inside a function it calls. That turned our own `list.fields = …`
// write into a self-dependency, so every run scheduled another run: an
// infinite reload loop. watch()'s callback runs outside reactive tracking, so
// only `meta.loading` (the explicit source) is ever a dependency.
// "Single" doctypes (most *Settings pages) have exactly one record, whose
// name is the doctype name itself — there's no `tabDoctypeName` table to
// list at all, so `frappe.client.get_list` throws a server-side
// ProgrammingError for them. Route straight to that one record's form
// instead of ever attempting a list for it.
watch(
  () => meta.loading,
  (loading) => {
    if (loading || meta.error) return
    if (meta.doc?.issingle) {
      router.replace(`/${doctype}/${encodeURIComponent(doctype)}`)
      return
    }
    list.fields = columns.value.map((c) => c.fieldname)
    list.reload()
  },
  { immediate: true },
)

function applySearch() {
  list.filters = search.value ? { name: ['like', `%${search.value}%`] } : {}
  list.start = 0
  list.reload()
}
</script>
