<template>
  <svg
    :class="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <component :is="element.tag" v-for="(element, index) in elements" :key="index" v-bind="element.attrs" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: String, default: 'i' }
})

const path = (d) => ({ tag: 'path', attrs: { d } })
const circle = (cx, cy, r) => ({ tag: 'circle', attrs: { cx, cy, r } })
const rect = (x, y, width, height, rx = 0) => ({ tag: 'rect', attrs: { x, y, width, height, rx } })

const ICONS = {
  home: [path('M3 10.5L12 3l9 7.5M5 9.5V21h14V9.5')],
  doc: [path('M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6')],
  users: [circle(9, 8, 3.5), path('M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6'), path('M16 4.6a3.5 3.5 0 010 6.8M18.5 14.4c1.8.8 3 2.6 3 5.6')],
  plus: [path('M12 5v14M5 12h14')],
  search: [circle(11, 11, 7), path('M20 20l-3.5-3.5')],
  x: [path('M6 6l12 12M18 6L6 18')],
  more: [circle(5, 12, 1.3), circle(12, 12, 1.3), circle(19, 12, 1.3)],
  down: [path('M6 9l6 6 6-6')],
  right: [path('M9 6l6 6-6 6')],
  back: [path('M15 6l-6 6 6 6')],
  download: [path('M12 4v11M7 11l5 5 5-5M5 20h14')],
  pencil: [path('M4 20h4L19.5 8.5a2.1 2.1 0 00-3-3L5 17zM14.5 6.5l3 3')],
  copy: [rect(9, 9, 11, 11, 1.5), path('M5 15V5.5A1.5 1.5 0 016.5 4H15')],
  trash: [path('M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3')],
  moon: [path('M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z')],
  sun: [circle(12, 12, 4), path('M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4')],
  user: [circle(12, 8, 4), path('M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7')],
  key: [rect(2.5, 6, 19, 12, 2), path('M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10')],
  menu: [path('M4 6h16M4 12h16M4 18h16')],
  rows: [path('M4 5h16M4 10h16M4 15h16M4 20h16')],
  check: [path('M5 13l4 4L19 7')],
  logout: [path('M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 8l-4 4 4 4M6 12h10')],
  camera: [path('M4 8h3l1.5-2h7L17 8h3v11H4z'), circle(12, 13, 3.5)],
  mail: [rect(3, 5, 18, 14, 2), path('M3.5 7l8.5 6 8.5-6')]
}

const elements = computed(() => ICONS[props.name] || [])
</script>
