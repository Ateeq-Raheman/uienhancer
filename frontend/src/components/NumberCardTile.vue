<template>
  <div
    class="animate-rise-in rounded-2xl border p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
    :class="[colorFor(card.label).soft, colorFor(card.label).border]"
    :style="{ animationDelay: `${delay}ms` }"
  >
    <div class="mb-2.5 flex items-center justify-between">
      <div class="text-xs font-semibold uppercase tracking-wide text-fg/35">{{ card.label }}</div>
      <div
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white"
        :class="colorFor(card.label).gradient"
      >
        <IconHash class="size-3.5" />
      </div>
    </div>
    <div class="font-display text-2xl font-bold text-fg">
      <span v-if="card.loading" class="inline-block h-7 w-14 animate-pulse rounded skeleton" />
      <span v-else-if="card.error" class="text-fg/25">&mdash;</span>
      <span v-else>{{ displayValue }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useNumberCard } from '@/data/workspaceWidgets'
import { colorFor } from '@/data/colors'
import IconHash from '~icons/lucide/hash'

const props = defineProps({
  name: { type: String, required: true },
  delay: { type: Number, default: 0 },
})
const card = useNumberCard(props.name)

const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
const displayValue = ref(formatter.format(0))

watch(
  () => card.value,
  (target, previous) => {
    if (target == null || Number.isNaN(target)) return
    const from = typeof previous === 'number' ? previous : 0
    const duration = 500
    const start = performance.now()
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      displayValue.value = formatter.format(from + (target - from) * eased)
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  },
  { immediate: true },
)
</script>
