<template>
  <dialog
    ref="dialogRef"
    :class="['modal', variant]"
    :aria-labelledby="titleId"
    @cancel.prevent="emit('close')"
    @click="onBackdropClick"
  >
    <header class="modal-head">
      <h2 :id="titleId">{{ title }}</h2>
      <button type="button" class="btn icon sm quiet" aria-label="Fechar" @click="emit('close')">
        <AppIcon name="x" />
      </button>
    </header>
    <div class="modal-body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="modal-foot">
      <slot name="footer" />
    </footer>
  </dialog>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  variant: { type: String, default: '' }
})

const emit = defineEmits(['close'])

const dialogRef = ref(null)
const titleId = `modal-title-${Math.random().toString(36).slice(2, 9)}`

const sync = () => {
  const dialog = dialogRef.value

  if (!dialog) {
    return
  }

  if (props.open && !dialog.open) {
    dialog.showModal()
  } else if (!props.open && dialog.open) {
    dialog.close()
  }
}

const onBackdropClick = (event) => {
  if (event.target === dialogRef.value) {
    emit('close')
  }
}

watch(() => props.open, sync)
onMounted(sync)
onBeforeUnmount(() => {
  if (dialogRef.value?.open) {
    dialogRef.value.close()
  }
})
</script>
