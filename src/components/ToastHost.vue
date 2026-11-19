<template>
  <div class="toasts" aria-live="polite">
    <div v-for="toast in toasts" :key="toast.id" class="toast" :role="toast.type === 'error' ? 'alert' : 'status'">
      <span>{{ toast.message }}</span>
      <button v-if="toast.action" type="button" @click="run(toast)">{{ toast.action.label }}</button>
      <button v-else type="button" class="dismiss" aria-label="Fechar" @click="remove(toast.id)">
        <AppIcon name="x" />
      </button>
    </div>
  </div>
</template>

<script setup>
import AppIcon from './AppIcon.vue'
import { useToast } from '../composables/useToast'

const { toasts, remove } = useToast()

const run = (toast) => {
  toast.action.run()
  remove(toast.id)
}
</script>
