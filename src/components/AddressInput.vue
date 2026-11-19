<template>
  <div class="combo">
    <input
      :id="id"
      :value="modelValue"
      v-tidy:name
      type="text"
      class="field"
      placeholder="Rua, número"
      autocomplete="off"
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="isOpen"
      :aria-controls="listId"
      :aria-activedescendant="activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined"
      @input="onInput"
      @focus="search(modelValue)"
      @blur="clear"
      @keydown="onKeydown"
    />
    <ul v-if="isOpen" :id="listId" role="listbox">
      <li v-if="loading" role="presentation"><span class="muted">A procurar...</span></li>
      <li
        v-for="(item, index) in suggestions"
        :id="`${listId}-${index}`"
        :key="`${item.label}-${item.postal}`"
        role="option"
        :aria-selected="index === activeIndex"
        @mousedown.prevent="choose(item)"
      >
        <span>{{ item.label }}</span>
        <small>{{ [item.postal, item.locality].filter(Boolean).join(' ') }}</small>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAddressAutocomplete } from '../composables/useAddressAutocomplete'

defineProps({
  modelValue: { type: String, default: '' },
  id: { type: String, default: undefined }
})

const emit = defineEmits(['update:modelValue', 'select'])

const { suggestions, loading, search, clear } = useAddressAutocomplete()
const activeIndex = ref(-1)
const listId = `address-list-${Math.random().toString(36).slice(2, 9)}`

const isOpen = computed(() => loading.value || suggestions.value.length > 0)

const onInput = (event) => {
  activeIndex.value = -1
  emit('update:modelValue', event.target.value)
  search(event.target.value)
}

const choose = (item) => {
  emit('update:modelValue', item.label)
  emit('select', item)
  activeIndex.value = -1
  clear()
}

const onKeydown = (event) => {
  if (!isOpen.value || suggestions.value.length === 0) {
    return
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value + 1) % suggestions.value.length
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = (activeIndex.value - 1 + suggestions.value.length) % suggestions.value.length
  } else if (event.key === 'Enter' && activeIndex.value >= 0) {
    event.preventDefault()
    choose(suggestions.value[activeIndex.value])
  } else if (event.key === 'Escape') {
    clear()
  }
}
</script>
