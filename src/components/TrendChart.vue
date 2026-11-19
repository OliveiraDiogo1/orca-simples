<template>
  <div ref="host" class="chart" @mouseleave="active = null">
    <svg
      :width="width"
      :height="HEIGHT"
      :viewBox="`0 0 ${width} ${HEIGHT}`"
      role="img"
      aria-label="Valor orçamentado e aprovado por mês nos últimos 12 meses"
    >
      <g v-for="tick in ticks" :key="tick.value">
        <line class="gl" :x1="pad.left" :x2="pad.left + innerWidth" :y1="tick.y" :y2="tick.y" />
        <text :x="pad.left - 8" :y="tick.y + 4" text-anchor="end">{{ tick.label }}</text>
      </g>
      <template v-for="(month, index) in months" :key="index">
        <text v-if="showLabel(index)" :x="x(index)" :y="HEIGHT - 6" text-anchor="middle">{{ monthLabel(month.date) }}</text>
      </template>
      <path class="s1a" :d="`${quotedPath} L${x(months.length - 1)},${y(0)} L${x(0)},${y(0)} Z`" />
      <path class="s1" :d="quotedPath" />
      <path class="s2" :d="wonPath" />
      <text :x="x(months.length - 1) + 8" :y="endLabels.quoted + 4" style="fill: var(--fg)">Orçamentado</text>
      <text :x="x(months.length - 1) + 8" :y="endLabels.won + 4" style="fill: var(--success)">Aprovado</text>
      <g v-if="active !== null">
        <line class="hair" :x1="x(active)" :x2="x(active)" :y1="pad.top" :y2="pad.top + innerHeight" />
        <circle class="dot1" :cx="x(active)" :cy="y(months[active].quoted)" r="4" />
        <circle class="dot2" :cx="x(active)" :cy="y(months[active].won)" r="4" />
      </g>
      <rect
        v-for="(month, index) in months"
        :key="`zone-${index}`"
        class="zone"
        :x="x(index) - band / 2"
        :y="pad.top"
        :width="band"
        :height="innerHeight"
        tabindex="0"
        :aria-label="zoneLabel(month)"
        @mousemove="active = index"
        @focus="active = index"
        @blur="active = null"
      />
    </svg>
    <div v-if="active !== null" class="tip" :style="tipStyle" role="status">
      <b>{{ capitalize(longMonth(months[active].date)) }}</b>
      <div><span>Orçamentado</span><span class="num">{{ formatCurrency(months[active].quoted) }}</span></div>
      <div><span>Aprovado</span><span class="num">{{ formatCurrency(months[active].won) }}</span></div>
      <div><span>Orçamentos</span><span class="num">{{ months[active].count }} ({{ months[active].wonCount }} aprovados)</span></div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { niceCeil } from '../utils/analytics'
import { formatCompactCurrency, formatCurrency } from '../utils/format'
import { capitalize } from '../utils/text'

const props = defineProps({
  months: { type: Array, required: true }
})

const HEIGHT = 280

const host = ref(null)
const width = ref(640)
const active = ref(null)
let observer = null

const pad = computed(() => ({ left: 56, right: width.value < 520 ? 64 : 84, top: 12, bottom: 28 }))
const innerWidth = computed(() => width.value - pad.value.left - pad.value.right)
const innerHeight = HEIGHT - 12 - 28
const max = computed(() => niceCeil(Math.max(...props.months.map((month) => month.quoted), 1000)))
const band = computed(() => innerWidth.value / (props.months.length - 1))

const x = (index) => pad.value.left + (index / (props.months.length - 1)) * innerWidth.value
const y = (value) => pad.value.top + innerHeight - (value / max.value) * innerHeight

const ticks = computed(() => [0, 1, 2, 3, 4].map((step) => {
  const value = (max.value / 4) * step
  return { value, y: y(value), label: formatCompactCurrency(value) }
}))

const buildPath = (key) => props.months.map((month, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)},${y(month[key]).toFixed(1)}`).join(' ')
const quotedPath = computed(() => buildPath('quoted'))
const wonPath = computed(() => buildPath('won'))

const endLabels = computed(() => {
  const last = props.months[props.months.length - 1]
  const quoted = y(last.quoted)
  let won = y(last.won)

  if (Math.abs(quoted - won) < 16) {
    won = quoted + (won >= quoted ? 16 : -16)
  }

  return { quoted, won }
})

const showLabel = (index) => {
  const step = width.value < 520 ? 2 : 1
  return index % step === (props.months.length - 1) % step
}

const monthLabel = (date) => {
  const label = date.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', '')
  return date.getMonth() === 0 ? `${label} ${String(date.getFullYear()).slice(2)}` : label
}

const longMonth = (date) => date.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })
const zoneLabel = (month) => `${longMonth(month.date)}: orçamentado ${formatCurrency(month.quoted)}, aprovado ${formatCurrency(month.won)}`

const tipStyle = computed(() => {
  const cx = x(active.value)
  const flip = cx + 230 > width.value
  return { display: 'block', left: `${Math.max(8, flip ? cx - 210 : cx + 32)}px`, top: '16px' }
})

const measure = () => {
  if (host.value) {
    width.value = Math.max(300, host.value.clientWidth - 32)
  }
}

onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(host.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>
