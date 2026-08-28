<template>
  <div class="max-w-7xl">
    <div class="sticky top-0 z-10 -mx-6 -mt-6 mb-5 border-b border-ink/5 bg-canvas px-6 pb-4 pt-6 [transform:translateZ(0)]">
      <div class="mb-4 flex items-center justify-between">
        <div>
          <RouterLink :to="`/${doctype}`" class="flex items-center gap-1 text-xs font-medium text-fg/40 transition hover:text-blue-600">
            <LucideArrowLeft class="size-3.5" /> {{ doctype }}
          </RouterLink>
          <div class="mt-1 flex items-center gap-2">
            <h1 class="font-display text-xl font-bold tracking-tight text-fg">
              {{ isNew ? `New ${doctype}` : name }}
            </h1>
            <span
              v-if="statusBadge"
              class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
              :class="STATUS_CLASS[statusBadge.theme]"
            >
              {{ statusBadge.label }}
            </span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <Button
            v-if="canSave"
            variant="solid"
            :loading="saving"
            class="!border !border-blue-800/40 !bg-gradient-to-b !from-blue-500 !via-blue-600 !to-blue-800 shadow-premium transition hover:brightness-110 active:scale-95"
            @click="onSave"
          >
            <template #prefix><LucideCheck class="size-4" /></template>
            Save
          </Button>
          <Button
            v-if="showSubmit"
            theme="green"
            variant="solid"
            :loading="submitting"
            @click="onSubmit"
          >
            <template #prefix><LucideCheckCheck class="size-4" /></template>
            Submit
          </Button>
          <Button
            v-if="showCancel"
            theme="red"
            variant="outline"
            :loading="cancelling"
            @click="onCancel"
          >
            <template #prefix><LucideBan class="size-4" /></template>
            Cancel
          </Button>
          <Button v-if="showDelete" theme="red" variant="outline" :loading="deleting" @click="onDelete">
            <template #prefix><LucideTrash2 class="size-4" /></template>
            Delete
          </Button>
        </div>
      </div>

      <div
        v-if="tabs.length > 1"
        class="flex gap-1 overflow-x-auto rounded-full bg-ink/5 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button
          v-for="(tab, i) in tabs"
          :key="i"
          class="relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors"
          :class="activeTab === i ? 'text-white' : 'text-fg/50 hover:text-fg'"
          @click="activeTab = i"
        >
          <span
            v-if="activeTab === i"
            class="absolute inset-0 -z-10 rounded-full border border-blue-800/40 bg-gradient-to-b from-blue-500 via-blue-600 to-blue-800 shadow-premium-sm transition-all"
          />
          {{ tab.label || 'Details' }}
        </button>
      </div>
    </div>

    <div v-if="meta.loading || (!isNew && docResource.get.loading && !docResource.doc)" class="flex flex-col gap-4">
      <div v-for="i in 2" :key="i" class="h-40 animate-pulse rounded-2xl skeleton" :style="{ animationDelay: `${i * 60}ms` }" />
    </div>
    <div v-else-if="meta.error" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
      {{ meta.error.messages?.[0] || meta.error.message }}
    </div>
    <div v-else-if="!isNew && docResource.get.error" class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
      {{ docResource.get.error.messages?.[0] || docResource.get.error.message }}
    </div>
    <Transition name="page" mode="out-in">
      <div :key="activeTab" class="flex flex-col gap-4">
        <FormSection
          v-for="(section, i) in tabs[activeTab]?.sections"
          :key="i"
          :section="section"
          :values="values"
          :read-only="isFormReadOnly"
          :doctype="doctype"
          :index="i"
        />
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { computed, reactive, watch, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { createResource, createDocumentResource, Button, toast, confirmDialog } from 'frappe-ui'
import { useDocMeta } from '@/data/meta'
import { buildFormLayout, castDefault } from '@/data/formLayout'
import { pushRecentDoctype } from '@/data/recent'
import { usePermission } from '@/data/permissions'
import FormSection from '@/components/FormSection.vue'

const STATUS_CLASS = {
  green: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  gray: 'bg-ink/5 text-fg/55',
}

const route = useRoute()
const router = useRouter()

const doctype = route.params.doctype
const isNew = route.name === 'DocTypeNew'
const name = route.params.name

onMounted(() => pushRecentDoctype(doctype))

// Unsaved-changes protection: a full browser close/reload has to use the
// native prompt (browsers won't let a page substitute its own UI there),
// but in-app SPA navigation gets our own confirmDialog so it matches the
// rest of the app instead of switching to a jarring native popup.
function warnOnUnload(e) {
  if (!isDirty.value) return
  e.preventDefault()
  e.returnValue = ''
}
onMounted(() => window.addEventListener('beforeunload', warnOnUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warnOnUnload))

onBeforeRouteLeave((to, from, next) => {
  if (!isDirty.value) return next()
  confirmDialog({
    title: 'Unsaved changes',
    message: "You have unsaved changes on this form. Leave without saving?",
    onConfirm: ({ hideDialog }) => {
      hideDialog()
      next()
    },
    onCancel: () => next(false),
  })
})

const meta = useDocMeta(doctype)
const saving = ref(false)
const submitting = ref(false)
const cancelling = ref(false)
const deleting = ref(false)
const activeTab = ref(0)

const tabs = computed(() => buildFormLayout(meta.fields))

// values: reactive bag of fieldname -> value, used for both create and edit forms
const values = reactive({})

const docResource = !isNew
  ? createDocumentResource({ doctype, name, auto: true })
  : null

// Snapshot of `values` right after the first real population (edit: doc
// loaded; new: defaults filled in) — compared against current `values` to
// know whether the form has unsaved changes. Stays null until that first
// population happens, so an in-flight load never looks "dirty".
const initialSnapshot = ref(null)

if (!isNew) {
  watch(
    () => docResource.doc,
    (doc) => {
      if (!doc) return
      Object.assign(values, doc)
      if (initialSnapshot.value === null) initialSnapshot.value = JSON.stringify(values)
    },
    { immediate: true },
  )
} else {
  watch(
    () => meta.fields,
    (flds) => {
      if (!flds.length) return
      for (const df of flds) {
        if (!(df.fieldname in values)) values[df.fieldname] = castDefault(df)
      }
      if (initialSnapshot.value === null) initialSnapshot.value = JSON.stringify(values)
    },
    { immediate: true },
  )
}

const isDirty = computed(
  () => initialSnapshot.value !== null && JSON.stringify(values) !== initialSnapshot.value,
)

// --- permissions ---
const writePerm = isNew
  ? usePermission(doctype, '', 'create')
  : usePermission(doctype, name, 'write')
const deletePerm = !isNew ? usePermission(doctype, name, 'delete') : null
const submitPerm = !isNew ? usePermission(doctype, name, 'submit') : null
const cancelPerm = !isNew ? usePermission(doctype, name, 'cancel') : null

const docstatus = computed(() => (!isNew && docResource.doc ? docResource.doc.docstatus : 0))
const isSubmittable = computed(() => !!meta.doc?.is_submittable)

const isFormReadOnly = computed(() => {
  if (isNew) return false
  if (docstatus.value !== 0) return true
  return !writePerm.allowed
})

const canSave = computed(() => docstatus.value === 0 && writePerm.allowed)
const showSubmit = computed(
  () => !isNew && isSubmittable.value && docstatus.value === 0 && submitPerm?.allowed,
)
const showCancel = computed(
  () => !isNew && isSubmittable.value && docstatus.value === 1 && cancelPerm?.allowed,
)
const showDelete = computed(
  () => !isNew && docstatus.value !== 1 && deletePerm?.allowed,
)

const statusBadge = computed(() => {
  if (isNew || !isSubmittable.value) return null
  if (docstatus.value === 1) return { label: 'Submitted', theme: 'green' }
  if (docstatus.value === 2) return { label: 'Cancelled', theme: 'red' }
  return { label: 'Draft', theme: 'gray' }
})

const insertResource = createResource({
  url: 'frappe.client.insert',
  method: 'POST',
  makeParams: () => ({ doc: { doctype, ...values } }),
})

function errorMessage(error) {
  return error?.messages?.[0] || error?.message || 'Something went wrong'
}

async function onSave() {
  saving.value = true
  try {
    if (isNew) {
      const doc = await insertResource.submit()
      toast.success(`${doctype} created`)
      initialSnapshot.value = JSON.stringify(values)
      router.replace(`/${doctype}/${encodeURIComponent(doc.name)}`)
    } else {
      Object.assign(docResource.doc, values)
      await docResource.save.submit()
      toast.success('Saved')
      initialSnapshot.value = JSON.stringify(values)
    }
  } catch (error) {
    toast.error(errorMessage(error))
  } finally {
    saving.value = false
  }
}

async function onSubmit() {
  submitting.value = true
  try {
    Object.assign(docResource.doc, values)
    await createResource({
      url: 'frappe.client.submit',
      method: 'POST',
      makeParams: () => ({ doc: docResource.doc }),
    }).submit()
    await docResource.reload()
    toast.success(`${doctype} submitted`)
  } catch (error) {
    toast.error(errorMessage(error))
  } finally {
    submitting.value = false
  }
}

function onCancel() {
  confirmDialog({
    title: 'Cancel document',
    message: `Cancel ${doctype} "${name}"?`,
    onConfirm: async ({ hideDialog }) => {
      cancelling.value = true
      try {
        await createResource({
          url: 'frappe.client.cancel',
          method: 'POST',
          makeParams: () => ({ doctype, name }),
        }).submit()
        await docResource.reload()
        toast.success(`${doctype} cancelled`)
      } catch (error) {
        toast.error(errorMessage(error))
      } finally {
        cancelling.value = false
        hideDialog()
      }
    },
  })
}

function onDelete() {
  confirmDialog({
    title: 'Delete record',
    message: `Delete ${doctype} "${name}"? This can't be undone.`,
    onConfirm: async ({ hideDialog }) => {
      deleting.value = true
      try {
        await docResource.delete.submit()
        toast.success(`${doctype} deleted`)
        router.replace(`/${doctype}`)
      } catch (error) {
        toast.error(errorMessage(error))
      } finally {
        deleting.value = false
        hideDialog()
      }
    },
  })
}
</script>
