<template>
  <div class="overflow-hidden rounded-2xl border shadow-card" :class="plate.border">
    <button
      v-if="section.label"
      type="button"
      class="flex w-full items-center justify-between border-b px-5 py-3.5 text-left"
      :class="[plate.bg, plate.border, section.collapsible ? 'cursor-pointer hover:brightness-95' : 'cursor-default']"
      @click="section.collapsible && (open = !open)"
    >
      <div>
        <div class="text-sm font-semibold" :class="plate.text">{{ section.label }}</div>
        <div v-if="section.description" class="mt-0.5 text-xs text-fg/40">
          {{ section.description }}
        </div>
      </div>
      <LucideChevronDown
        v-if="section.collapsible"
        class="size-4 shrink-0 transition-transform"
        :class="[plate.text, { '-rotate-90': !open }]"
      />
    </button>

    <!--
      An unlabeled section can still be `collapsible` in Frappe's metadata
      (e.g. Material Request's "Terms" section) — give it the same toggle
      affordance as a labeled one instead of just a decorative strip, since a
      strip with no click handler made a real section permanently
      unreachable (see IMPROVEMENTS.md #2).
    -->
    <button
      v-else-if="section.collapsible"
      type="button"
      class="flex h-1.5 w-full items-center justify-center bg-gradient-to-r transition-all hover:h-6"
      :class="plate.gradient"
      @click="open = !open"
    >
      <LucideChevronDown class="size-3.5 text-white opacity-0 transition-opacity hover:opacity-100" :class="{ '-rotate-90': !open }" />
    </button>
    <div v-else class="h-1.5 bg-gradient-to-r" :class="plate.gradient"></div>

    <!--
      A plain CSS grid with one flex column per Frappe "column break" leaves
      big dead space whenever one column has fewer fields than the others
      (e.g. 3 fields vs 9) — each column's height is independent. CSS
      multi-column flow instead auto-balances total height across columns,
      so short and long columns even out, while `break-inside-avoid` keeps
      each field from being split across a column boundary.
    -->
    <div v-show="open" class="p-5" :class="[plate.soft, columnsClass]">
      <div v-for="df in fields" :key="df.fieldname" class="mb-4 break-inside-avoid-column">
        <DocField :df="df" v-model="values[df.fieldname]" :force-read-only="readOnly" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import DocField from './DocField.vue'
import { colorFor } from '@/data/colors'

const props = defineProps({
  section: { type: Object, required: true },
  values: { type: Object, required: true },
  readOnly: { type: Boolean, default: false },
  doctype: { type: String, default: '' },
  index: { type: Number, default: 0 },
})

// Frappe's `collapsible` sections often rely on `collapsible_depends_on` —
// client-script logic we don't (and can't fully) replicate — to decide
// whether to start open or closed. Defaulting to closed meant an unlabeled
// collapsible section with no visible toggle was permanently stuck hidden.
// Always starting open is the safe default: nothing is ever unreachable, and
// a user can still manually collapse a section they don't need.
const open = ref(true)

// Color each section by doctype + section label/index so every doctype's
// form has its own identity, and a form with several sections shows several
// distinct color plates rather than one repeated tint.
const plate = computed(() => colorFor(`${props.doctype}:${props.section.label || props.index}`))

const fields = computed(() => props.section.columns.flatMap((c) => c.fields))

const columnsClass = computed(() => {
  const n = props.section.columns.length
  if (n <= 1) return ''
  if (n === 2) return 'md:columns-2 md:gap-x-8'
  return 'md:columns-2 lg:columns-3 md:gap-x-8'
})
</script>
