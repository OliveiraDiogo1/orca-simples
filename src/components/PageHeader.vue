<template>
  <div>
    <nav v-if="crumbs.length" class="crumbs" aria-label="Localização">
      <template v-for="(crumb, index) in crumbs" :key="index">
        <AppIcon v-if="index > 0" name="right" size="i i-xs" />
        <router-link v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</router-link>
        <span v-else aria-current="page">{{ crumb.label }}</span>
      </template>
    </nav>
    <div class="ph">
      <div>
        <h1>{{ title }}</h1>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.actions" class="page-actions">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  crumbs: { type: Array, default: () => [] }
})
</script>
