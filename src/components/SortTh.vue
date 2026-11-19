<template>
  <th scope="col" :class="cls" :aria-sort="ariaSort">
    <button class="sort" type="button" @click="emit('sort', sortKey)">
      {{ label }}
      <AppIcon name="down" />
    </button>
  </th>
</template>

<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  label: { type: String, required: true },
  sortKey: { type: String, required: true },
  sort: { type: Object, required: true },
  cls: { type: String, default: '' }
})

const emit = defineEmits(['sort'])

const ariaSort = computed(() => {
  if (props.sort.key !== props.sortKey) {
    return undefined
  }

  return props.sort.dir === 1 ? 'ascending' : 'descending'
})
</script>
