<template>
  <span v-if="state.kind === 'done' || state.kind === 'ok'" class="muted">{{ formatDate(validUntil(quote)) }}</span>
  <span v-else-if="state.kind === 'expired'" class="t-bad">Expirou há {{ formatPlural(state.days, 'dia', 'dias') }}</span>
  <span v-else class="t-warn">{{ state.days === 0 ? 'Expira hoje' : `Expira em ${formatPlural(state.days, 'dia', 'dias')}` }}</span>
</template>

<script setup>
import { computed } from 'vue'
import { formatDate, formatPlural } from '../utils/format'
import { validUntil, validityState } from '../utils/orcamento'

const props = defineProps({
  quote: { type: Object, required: true }
})

const state = computed(() => validityState(props.quote))
</script>
