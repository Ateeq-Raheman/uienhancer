<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-[12vh] backdrop-blur-sm"
        @mousedown.self="close"
      >
        <Transition
          appear
          enter-active-class="animate-pop-in"
          leave-active-class="transition duration-100 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
        >
          <div
            class="w-full max-w-xl overflow-hidden rounded-2xl border border-ink/10 bg-panel shadow-2xl"
          >
            <div class="h-1 bg-gradient-to-r from-blue-600 to-blue-400"></div>
            <Combobox nullable @update:model-value="select">
              <div class="relative flex items-center border-b border-ink/5 px-4">
                <LucideSearch class="size-4 shrink-0 text-blue-500" />
                <ComboboxInput
                  ref="inputRef"
                  class="w-full border-none bg-transparent py-3.5 pl-3 text-sm text-fg placeholder-ink/35 focus:outline-none focus:ring-0"
                  placeholder="Search doctypes, jump to a record…"
                  :display-value="() => query"
                  @change="query = $event.target.value"
                />
                <kbd class="ml-2 shrink-0 rounded border border-ink/10 bg-ink/5 px-1.5 py-0.5 font-sans text-[10px] text-fg/40">
                  esc
                </kbd>
              </div>

              <ComboboxOptions static class="max-h-96 overflow-y-auto p-2">
                <div v-if="!groups.length" class="px-3 py-8 text-center text-sm text-fg/40">
                  No matches for "{{ query }}"
                </div>

                <div v-for="group in groups" :key="group.title" class="mb-1 last:mb-0">
                  <div class="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-fg/35">
                    {{ group.title }}
                  </div>
                  <ComboboxOption
                    v-for="item in group.items"
                    :key="item.name"
                    v-slot="{ active }"
                    :value="item"
                    as="template"
                  >
                    <button
                      type="button"
                      class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors"
                      :class="active ? 'bg-blue-50 dark:bg-blue-900/30' : ''"
                    >
                      <div
                        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-semibold text-white"
                        :class="colorFor(item.name).gradient"
                      >
                        {{ (item.title || item.name).slice(0, 1).toUpperCase() }}
                      </div>
                      <div class="min-w-0 flex-1">
                        <div class="truncate text-sm font-medium text-fg">{{ item.title }}</div>
                        <div v-if="item.description && item.description !== item.title" class="truncate text-xs text-fg/40">
                          {{ item.description }}
                        </div>
                      </div>
                      <LucideCornerDownLeft
                        class="size-3.5 shrink-0 text-fg/20 transition-opacity"
                        :class="active ? 'opacity-100' : 'opacity-0'"
                      />
                    </button>
                  </ComboboxOption>
                </div>
              </ComboboxOptions>
            </Combobox>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Combobox, ComboboxInput, ComboboxOptions, ComboboxOption } from '@headlessui/vue'
import { colorFor } from '@/data/colors'
import LucideSearch from '~icons/lucide/search'
import LucideCornerDownLeft from '~icons/lucide/corner-down-left'

const props = defineProps({
  show: { type: Boolean, default: false },
  searchQuery: { type: String, default: '' },
  groups: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:show', 'update:searchQuery', 'select'])

const inputRef = ref(null)
const query = ref(props.searchQuery)

watch(query, (v) => emit('update:searchQuery', v))
watch(
  () => props.show,
  async (show) => {
    if (show) {
      query.value = ''
      await nextTick()
      inputRef.value?.$el?.focus?.()
    }
  },
)

function close() {
  emit('update:show', false)
}

function select(item) {
  emit('select', item)
  close()
}

function keydownWatcher(e) {
  if (e.key === 'Escape' && props.show) {
    close()
    e.preventDefault()
  }
  if (e.key === 'k' && (e.ctrlKey || e.metaKey)) {
    emit('update:show', true)
    e.preventDefault()
  }
}

onMounted(() => window.addEventListener('keydown', keydownWatcher))
onBeforeUnmount(() => window.removeEventListener('keydown', keydownWatcher))
</script>
