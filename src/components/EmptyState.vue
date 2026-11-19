<template>
  <div class="empty">
    <b>{{ title }}</b>
    <span v-if="description">{{ description }}</span>
    <div v-if="$slots.default" class="mt-3">
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' }
})
</script>
