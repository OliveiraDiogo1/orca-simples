<template>
  <button
    ref="triggerRef"
    class="btn icon sm quiet"
    type="button"
    :aria-label="label"
    aria-haspopup="menu"
    :aria-expanded="open"
    @click.stop="toggle"
  >
    <AppIcon name="more" />
  </button>
  <Teleport to="body">
    <div v-if="open" ref="menuRef" class="menu on" role="menu" :style="position" @keydown="onMenuKeydown">
      <template v-for="(item, index) in items" :key="index">
        <hr v-if="item === '-'" />
        <button v-else type="button" role="menuitem" :class="{ danger: item.danger }" @click="choose(item)">
          <AppIcon :name="item.icon" />
          {{ item.label }}
        </button>
      </template>
    </div>
  </Teleport>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'

defineProps({
  items: { type: Array, required: true },
  label: { type: String, default: 'Mais ações' }
})

const open = ref(false)
const triggerRef = ref(null)
const menuRef = ref(null)
const position = ref({})

const close = () => {
  open.value = false
}

const place = () => {
  const trigger = triggerRef.value
  const menu = menuRef.value

  if (!trigger || !menu) {
    return
  }

  const rect = trigger.getBoundingClientRect()
  const left = Math.max(8, Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8))
  const below = rect.bottom + menu.offsetHeight + 8 <= window.innerHeight
  position.value = { left: `${left}px`, top: `${below ? rect.bottom + 4 : rect.top - menu.offsetHeight - 4}px` }
}

const onDocumentClick = (event) => {
  if (!menuRef.value?.contains(event.target) && !triggerRef.value?.contains(event.target)) {
    close()
  }
}

const onEscape = (event) => {
  if (event.key === 'Escape') {
    close()
    triggerRef.value?.focus()
  }
}

const toggle = async () => {
  open.value = !open.value

  if (open.value) {
    await nextTick()
    place()
    menuRef.value?.querySelector('button')?.focus()
  }
}

const choose = (item) => {
  close()
  item.run()
}

const onMenuKeydown = (event) => {
  const buttons = [...menuRef.value.querySelectorAll('button')]
  const index = buttons.indexOf(document.activeElement)

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    buttons[(index + 1) % buttons.length].focus()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    buttons[(index - 1 + buttons.length) % buttons.length].focus()
  }
}

const detach = () => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onEscape)
  window.removeEventListener('scroll', close, true)
  window.removeEventListener('resize', close)
}

watch(open, (value) => {
  if (value) {
    document.addEventListener('click', onDocumentClick)
    document.addEventListener('keydown', onEscape)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
  } else {
    detach()
  }
})

onBeforeUnmount(detach)
</script>
