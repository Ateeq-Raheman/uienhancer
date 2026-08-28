<template>
  <div class="space-y-1.5">
    <FormLabel :label="df.label" size="sm" />
    <div class="overflow-hidden rounded-lg border border-ink/15 bg-panel">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-ink/10 bg-ink/[0.02] text-left text-[11px] font-semibold uppercase tracking-wide text-fg/40">
              <th class="w-8 px-2 py-2"></th>
              <th v-for="col in columns" :key="col.fieldname" class="whitespace-nowrap px-3 py-2">
                {{ col.label }}
              </th>
              <th class="w-16 px-2 py-2"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in rows" :key="row.name || i" class="border-b border-ink/5 last:border-0">
              <td class="px-2 py-1.5 text-xs text-fg/30">{{ i + 1 }}</td>
              <td v-for="col in columns" :key="col.fieldname" class="px-2 py-1.5">
                <FormControl
                  v-if="col.df.fieldtype === 'Check'"
                  type="checkbox"
                  :disabled="readOnly"
                  :model-value="Boolean(Number(row[col.fieldname]) || false)"
                  @update:model-value="(v) => (row[col.fieldname] = v ? 1 : 0)"
                />
                <FormControl
                  v-else-if="col.df.fieldtype === 'Select'"
                  type="select"
                  variant="outline"
                  size="sm"
                  :disabled="readOnly"
                  :options="(col.df.options || '').split('\n').filter(Boolean)"
                  :model-value="row[col.fieldname]"
                  @update:model-value="(v) => (row[col.fieldname] = v)"
                />
                <FormControl
                  v-else
                  :type="cellInputType(col.df)"
                  variant="outline"
                  size="sm"
                  :disabled="readOnly"
                  :model-value="row[col.fieldname]"
                  @update:model-value="(v) => (row[col.fieldname] = v)"
                />
              </td>
              <td class="px-2 py-1.5 text-right">
                <div class="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    class="rounded p-1 text-fg/30 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30"
                    :title="readOnly ? 'View all fields' : 'Edit all fields'"
                    @click="editingIndex = i"
                  >
                    <LucidePencil class="size-3.5" />
                  </button>
                  <button
                    v-if="!readOnly"
                    type="button"
                    class="rounded p-1 text-fg/30 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30"
                    title="Remove row"
                    @click="removeRow(i)"
                  >
                    <LucideTrash2 class="size-3.5" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td :colspan="columns.length + 2" class="px-3 py-5 text-center text-xs text-fg/35">
                No rows yet
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <button
        v-if="!readOnly"
        type="button"
        class="flex w-full items-center justify-center gap-1.5 border-t border-ink/10 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
        @click="addRow"
      >
        <LucidePlus class="size-3.5" /> Add row
      </button>
    </div>
    <p v-if="!readOnly" class="text-xs text-fg/30">
      Link fields here take the target record's name as plain text (no
      inline search yet) — an invalid name will only be caught when you save.
    </p>

    <!--
      The table above only shows a handful of "in list view" columns — the
      same convention Frappe's own grid uses. But unlike Frappe's grid,
      which lets you open any row into a full form, ours had no way to reach
      a child row's *other* fields at all. This dialog is that: every real
      field of the child doctype, not just the visible columns.
    -->
    <Dialog v-model="dialogOpen" :options="{ title: df.label, size: 'lg' }">
      <template #body-content>
        <div v-if="editingRowFields.length" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DocField
            v-for="rf in editingRowFields"
            :key="rf.fieldname"
            :df="rf"
            :model-value="editingRow?.[rf.fieldname]"
            :force-read-only="readOnly"
            @update:model-value="(v) => setEditingField(rf.fieldname, v)"
          />
        </div>
        <p v-else class="text-sm text-fg/40">No editable fields on this row.</p>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { FormControl, FormLabel, Dialog } from 'frappe-ui'
import { useDocMeta } from '@/data/meta'
import DocField from './DocField.vue'

const NON_COLUMN_FIELDTYPES = [
  'Section Break',
  'Column Break',
  'Tab Break',
  'Table',
  'Table MultiSelect',
  'HTML',
  'Button',
  'Fold',
  'Heading',
]

const NUMERIC_FIELDTYPES = ['Int', 'Float', 'Currency', 'Percent']

const props = defineProps({
  df: { type: Object, required: true },
  modelValue: { type: Array, default: () => [] },
  readOnly: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

const childDoctype = props.df.options
const meta = useDocMeta(childDoctype)

const rows = computed(() => props.modelValue || [])

const isColumnable = (f) => !NON_COLUMN_FIELDTYPES.includes(f.fieldtype)

const columns = computed(() => {
  if (!meta.fields.length) return []
  const inListView = meta.fields.filter((f) => f.in_list_view && isColumnable(f))
  const chosen = inListView.length ? inListView : meta.fields.filter(isColumnable).slice(0, 4)
  return chosen.slice(0, 6).map((fieldDf) => ({
    fieldname: fieldDf.fieldname,
    label: fieldDf.label || fieldDf.fieldname,
    df: fieldDf,
  }))
})

// Every real, editable field on the child doctype — used by the "pencil"
// dialog so nothing is ever only reachable through the compact row view.
const allFields = computed(() => meta.fields.filter(isColumnable))

const editingIndex = ref(null)
const editingRow = computed(() => (editingIndex.value == null ? null : rows.value[editingIndex.value]))
const editingRowFields = computed(() => (editingRow.value ? allFields.value : []))
const dialogOpen = computed({
  get: () => editingIndex.value !== null,
  set: (v) => {
    if (!v) editingIndex.value = null
  },
})

function setEditingField(fieldname, value) {
  if (editingRow.value) editingRow.value[fieldname] = value
}

function cellInputType(fieldDf) {
  if (NUMERIC_FIELDTYPES.includes(fieldDf.fieldtype)) return 'number'
  if (fieldDf.fieldtype === 'Date') return 'date'
  if (fieldDf.fieldtype === 'Datetime') return 'datetime-local'
  return 'text'
}

function blankRow() {
  const row = {
    name: `new-${childDoctype.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    doctype: childDoctype,
  }
  for (const col of columns.value) {
    row[col.fieldname] = col.df.fieldtype === 'Check' ? 0 : (col.df.default ?? null)
  }
  return row
}

function addRow() {
  emit('update:modelValue', [...rows.value, blankRow()])
}

function removeRow(i) {
  const copy = rows.value.slice()
  copy.splice(i, 1)
  emit('update:modelValue', copy)
}
</script>
