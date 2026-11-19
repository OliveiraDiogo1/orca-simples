<template>
  <BaseModal :open="Boolean(state)" :title="state?.title || ''" variant="narrow-dialog" @close="cancel">
    <p class="modal-text">{{ state?.message }}</p>
    <template #footer>
      <button type="button" class="btn" @click="cancel">{{ state?.cancelLabel }}</button>
      <button type="button" :class="['btn', state?.danger ? 'danger' : 'primary']" @click="accept">
        {{ state?.confirmLabel }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import BaseModal from './BaseModal.vue'
import { useConfirm } from '../composables/useConfirm'

const { state, accept, cancel } = useConfirm()
</script>
