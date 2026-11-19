<template>
  <AppLayout v-if="route.meta.layout === 'app'">
    <router-view :key="route.fullPath" />
  </AppLayout>
  <AuthLayout v-else-if="route.meta.layout === 'auth'">
    <router-view :key="route.fullPath" />
  </AuthLayout>
  <router-view v-else />

  <ConfirmDialog />
  <ToastHost />
</template>

<script setup>
import { useRoute } from 'vue-router'
import AppLayout from './components/AppLayout.vue'
import AuthLayout from './components/AuthLayout.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import ToastHost from './components/ToastHost.vue'

const route = useRoute()
</script>
