<template>
  <span :class="['st', status]">{{ getStatusLabel(status) }}</span>
</template>

<script setup>
import { getStatusLabel } from '../utils/orcamento'

defineProps({
  status: { type: String, default: '' }
})
</script>
