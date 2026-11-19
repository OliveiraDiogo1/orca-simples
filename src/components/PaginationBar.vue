<template>
  <div class="pager">
    <span class="num">{{ from }}–{{ to }} de {{ total }}</span>
    <div class="pager-r">
      <label>
        Linhas
        <select class="field" :value="size" @change="emit('update:size', Number($event.target.value))">
          <option v-for="option in SIZES" :key="option" :value="option">{{ option }}</option>
        </select>
      </label>
      <nav class="pages" aria-label="Páginas">
        <button type="button" :disabled="page === 1" aria-label="Página anterior" @click="emit('update:page', page - 1)">
          <AppIcon name="back" />
        </button>
        <template v-for="(item, index) in items" :key="index">
          <span v-if="item === 0" class="muted">…</span>
          <button v-else type="button" class="num" :aria-current="item === page ? 'page' : undefined" @click="emit('update:page', item)">
            {{ item }}
          </button>
        </template>
        <button type="button" :disabled="page === pages" aria-label="Página seguinte" @click="emit('update:page', page + 1)">
          <AppIcon name="right" />
        </button>
      </nav>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const SIZES = [25, 50, 100]

const props = defineProps({
  total: { type: Number, required: true },
  page: { type: Number, required: true },
  size: { type: Number, required: true }
})

const emit = defineEmits(['update:page', 'update:size'])

const pages = computed(() => Math.max(1, Math.ceil(props.total / props.size)))
const from = computed(() => (props.total ? (props.page - 1) * props.size + 1 : 0))
const to = computed(() => Math.min(props.total, props.page * props.size))

const items = computed(() => {
  const list = []

  for (let current = 1; current <= pages.value; current += 1) {
    if (current === 1 || current === pages.value || Math.abs(current - props.page) <= 1) {
      list.push(current)
    } else if (list[list.length - 1] !== 0) {
      list.push(0)
    }
  }

  return list
})
</script>
