<template>
  <FrappeUIProvider>
    <AppShell />
    <Dialogs />
  </FrappeUIProvider>
</template>

<script setup>
import { FrappeUIProvider, Dialogs } from 'frappe-ui'
import AppShell from './layouts/AppShell.vue'
</script>
