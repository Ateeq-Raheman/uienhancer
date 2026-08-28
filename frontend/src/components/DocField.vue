<template>
  <ChildTable
    v-if="df.fieldtype === 'Table'"
    :df="df"
    :model-value="modelValue"
    :read-only="isReadOnly"
    @update:model-value="(v) => emit('update:modelValue', v)"
  />

  <div v-else-if="df.fieldtype === 'Link' && isReadOnly" class="space-y-1.5">
    <FormLabel :label="df.label" size="sm" />
    <div class="rounded-lg border border-ink/15 bg-ink/[0.02] px-2.5 py-1.5 text-sm text-fg/50">
      {{ modelValue || '—' }}
    </div>
  </div>

  <Link
    v-else-if="df.fieldtype === 'Link'"
    :doctype="df.options"
    :label="df.label"
    :required="!!df.reqd"
    variant="outline"
    :model-value="modelValue"
    @update:model-value="(v) => emit('update:modelValue', v)"
  />

  <FormControl
    v-else-if="df.fieldtype === 'Check'"
    type="checkbox"
    :label="df.label"
    :disabled="isReadOnly"
    :model-value="Boolean(Number(modelValue) || false)"
    @update:model-value="(v) => emit('update:modelValue', v ? 1 : 0)"
  />

  <FormControl
    v-else
    :type="controlType"
    variant="outline"
    :label="df.label"
    :required="!!df.reqd"
    :disabled="isReadOnly"
    :options="selectOptions"
    :model-value="modelValue"
    @update:model-value="(v) => emit('update:modelValue', v)"
  />
</template>

<script setup>
import { computed } from 'vue'
import { FormControl, FormLabel } from 'frappe-ui'
import { Link } from 'frappe-ui/frappe'
import ChildTable from './ChildTable.vue'

const props = defineProps({
  df: { type: Object, required: true },
  modelValue: { default: null },
  forceReadOnly: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])

const isReadOnly = computed(() => !!props.df.read_only || props.forceReadOnly)

const TYPE_MAP = {
  'Small Text': 'textarea',
  Text: 'textarea',
  'Long Text': 'textarea',
  'Text Editor': 'textarea',
  Code: 'textarea',
  Select: 'select',
  Date: 'date',
  Datetime: 'datetime-local',
  Int: 'number',
  Float: 'number',
  Currency: 'number',
  Percent: 'number',
  Password: 'password',
}

const controlType = computed(() => TYPE_MAP[props.df.fieldtype] || 'text')

const selectOptions = computed(() =>
  props.df.fieldtype === 'Select'
    ? (props.df.options || '').split('\n').filter(Boolean)
    : undefined,
)
</script>
