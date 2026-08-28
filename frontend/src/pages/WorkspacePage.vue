<template>
  <WorkspaceView :name="route.params.name">
    <template #empty>
      <div class="text-sm text-gray-500">Workspace "{{ route.params.name }}" was not found.</div>
    </template>
  </WorkspaceView>
</template>

<script setup>
import { useRoute } from 'vue-router'
import WorkspaceView from '@/components/WorkspaceView.vue'

const route = useRoute()
</script>
