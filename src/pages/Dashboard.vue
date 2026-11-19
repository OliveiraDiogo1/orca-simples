<template>
  <div>
    <PageHeader title="Painel" :subtitle="subtitle">
      <template #actions>
        <div class="seg" role="group" aria-label="Período">
          <button v-for="item in PERIODS" :key="item.key" type="button" :aria-pressed="period === item.key" @click="period = item.key">
            {{ item.label }}
          </button>
        </div>
      </template>
    </PageHeader>

    <div v-if="!loaded && loading" class="box loading-rows" aria-busy="true">
      <div v-for="n in 4" :key="n" class="skeleton" style="height: 48px"></div>
    </div>

    <div v-else-if="loaded && quotes.length === 0" class="box">
      <EmptyState title="Ainda não tem orçamentos" description="Crie o primeiro orçamento para começar a acompanhar valores, estados e validade.">
        <router-link to="/orcamento/novo" class="btn primary">Criar primeiro orçamento</router-link>
      </EmptyState>
    </div>

    <template v-else-if="loaded">
      <div class="box kpi-strip">
        <div v-for="kpi in kpis" :key="kpi.label" class="kpi">
          <span>{{ kpi.label }}</span>
          <strong class="num">{{ kpi.value }}</strong>
          <small v-if="kpi.delta"><span :class="kpi.delta.tone">{{ kpi.delta.text }}</span> face ao período anterior</small>
          <small v-else>
            {{ kpi.note }}<template v-if="kpi.warn">, <span class="t-warn">{{ kpi.warn }}</span></template>
          </small>
        </div>
      </div>

      <div class="grid-main">
        <section class="box" aria-labelledby="h-chart">
          <div class="box-head">
            <div>
              <h2 id="h-chart">Orçamentado e aprovado por mês</h2>
              <p>Últimos 12 meses, valores sem IVA</p>
            </div>
            <button type="button" class="btn sm quiet" :aria-pressed="showTable" @click="showTable = !showTable">
              {{ showTable ? 'Ver como gráfico' : 'Ver como tabela' }}
            </button>
          </div>
          <template v-if="!showTable">
            <TrendChart :months="months" />
            <div class="legend">
              <span>
                <svg width="22" height="8" aria-hidden="true"><line x1="0" y1="4" x2="22" y2="4" style="stroke: var(--primary)" stroke-width="2" /></svg>
                Orçamentado
              </span>
              <span>
                <svg width="22" height="8" aria-hidden="true"><line x1="0" y1="4" x2="22" y2="4" style="stroke: var(--success-mark)" stroke-width="2" stroke-dasharray="5 4" /></svg>
                Aprovado
              </span>
            </div>
          </template>
          <div v-else class="table-scroll">
            <table class="t mini">
              <thead>
                <tr><th scope="col">Mês</th><th scope="col" class="r">Orçamentado</th><th scope="col" class="r">Aprovado</th><th scope="col" class="r">Orçamentos</th></tr>
              </thead>
              <tbody>
                <tr v-for="(month, index) in months" :key="index">
                  <td>{{ capitalize(month.date.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })) }}</td>
                  <td class="r num">{{ formatCurrency(month.quoted) }}</td>
                  <td class="r num">{{ formatCurrency(month.won) }}</td>
                  <td class="r num">{{ month.count }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="box" aria-labelledby="h-todo">
          <div class="box-head"><h2 id="h-todo">Para tratar</h2></div>
          <div class="todo">
            <button v-for="item in todo" :key="item.label" type="button" @click="item.go()">
              <b>{{ item.label }}</b>
              <span :class="['n', 'num', item.tone]">{{ item.n }}</span>
              <AppIcon name="right" />
              <small>{{ item.sub }}</small>
            </button>
          </div>
        </section>
      </div>

      <div class="grid-3">
        <section class="box" aria-labelledby="h-state">
          <div class="box-head">
            <div>
              <h2 id="h-state">Estado dos orçamentos</h2>
              <p>{{ formatPlural(inPeriod.length, 'orçamento emitido', 'orçamentos emitidos') }} no período</p>
            </div>
          </div>
          <div class="box-body">
            <div class="stack-bar" role="img" aria-label="Proporção por estado">
              <i v-for="row in breakdown" :key="row.status" :style="{ '--mk': MARKS[row.status], flex: row.count }"></i>
            </div>
            <table class="t mini flush">
              <thead>
                <tr><th scope="col">Estado</th><th scope="col" class="r">Nº</th><th scope="col" class="r">%</th><th scope="col" class="r">Valor</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in breakdown" :key="row.status" class="clickable" @click="openList({ status: row.status })">
                  <td><StatusMark :status="row.status" /></td>
                  <td class="r num">{{ row.count }}</td>
                  <td class="r num muted">{{ formatPercent(row.share) }}</td>
                  <td class="r num">{{ formatCurrency(row.value) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="box" aria-labelledby="h-band">
          <div class="box-head">
            <div>
              <h2 id="h-band">Aprovação por valor</h2>
              <p>Aprovados entre os já respondidos</p>
            </div>
          </div>
          <table class="t mini">
            <thead>
              <tr><th scope="col">Escalão</th><th scope="col" class="r">Nº</th><th scope="col">Aprovação</th></tr>
            </thead>
            <tbody>
              <tr v-for="band in bands" :key="band.key" class="clickable" @click="openList({ value: band.key })">
                <td>{{ band.label }}</td>
                <td class="r num">{{ band.count }}</td>
                <td>
                  <div class="row nowrap" style="flex-wrap: nowrap">
                    <div class="meter grow"><i :style="{ width: `${(band.rate || 0) * 100}%` }"></i></div>
                    <span class="num meter-value">{{ band.rate === null ? '—' : formatPercent(band.rate) }}</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="box" aria-labelledby="h-top">
          <div class="box-head">
            <div>
              <h2 id="h-top">Principais clientes</h2>
              <p>Por valor aprovado no período</p>
            </div>
            <router-link to="/clientes" class="inline-link">Todos</router-link>
          </div>
          <p v-if="top.length === 0" class="empty">Sem orçamentos aprovados no período.</p>
          <div v-else class="table-scroll">
            <table class="t mini">
              <thead>
                <tr><th scope="col">Cliente</th><th scope="col" class="r">Aprov.</th><th scope="col" class="r">Valor</th></tr>
              </thead>
              <tbody>
                <tr v-for="client in top" :key="client.key" :class="{ clickable: client.clientId }" @click="client.clientId && router.push(`/clientes/${client.clientId}`)">
                  <td><div class="ellipsis" style="max-width: 160px">{{ client.name }}</div></td>
                  <td class="r num">{{ client.count }}</td>
                  <td class="r num">{{ formatCurrency(client.value) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section class="box" aria-labelledby="h-recent">
        <div class="box-head">
          <h2 id="h-recent">Últimos orçamentos</h2>
          <router-link to="/orcamentos" class="inline-link">Ver todos</router-link>
        </div>
        <div class="table-scroll">
          <table class="t">
            <thead>
              <tr>
                <th scope="col" class="hide-sm">Nº</th>
                <th scope="col">Cliente</th>
                <th scope="col" class="hide-sm">Emitido</th>
                <th scope="col" class="hide-md">Validade</th>
                <th scope="col">Estado</th>
                <th scope="col" class="r">Valor</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="quote in recent" :key="quote.id" class="clickable" @click="router.push(`/orcamento/${quote.id}`)">
                <td class="id num hide-sm">{{ formatNumber(quote) }}</td>
                <td><div class="ellipsis strong">{{ quote.client_name }}</div></td>
                <td class="num hide-sm">{{ formatDate(quote.date) }}</td>
                <td class="hide-md"><ValidityText :quote="quote" /></td>
                <td><StatusMark :status="quote.status" /></td>
                <td class="r num strong">{{ formatCurrency(quote.total) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import StatusMark from '../components/StatusMark.vue'
import TrendChart from '../components/TrendChart.vue'
import ValidityText from '../components/ValidityText.vue'
import { resetClientFilters, resetQuoteFilters } from '../composables/useListState'
import { useStore } from '../composables/useStore'
import { PERIODS, bandStats, inRange, metricsOf, monthSeries, periodRange, statusBreakdown, sumTotals, todoStats, topClients } from '../utils/analytics'
import { formatCurrency, formatDate, formatPercent, formatPlural } from '../utils/format'
import { formatNumber } from '../utils/orcamento'
import { capitalize } from '../utils/text'

const DAY_MS = 86400000
const MARKS = {
  pending: 'var(--warning-mark)',
  approved: 'var(--success-mark)',
  completed: 'var(--info-mark)',
  rejected: 'var(--danger-mark)'
}

const router = useRouter()
const { quotes, loaded, loading, lastQuoteByClient } = useStore()

const now = Date.now()
const period = ref('365')
const showTable = ref(false)

const range = computed(() => periodRange(period.value, now))
const inPeriod = computed(() => quotes.value.filter((quote) => inRange(quote, range.value.from, now + DAY_MS)))
const before = computed(() => quotes.value.filter((quote) => inRange(quote, range.value.previousFrom, range.value.from)))
const current = computed(() => metricsOf(inPeriod.value))
const previous = computed(() => metricsOf(before.value))
const months = computed(() => monthSeries(quotes.value, now))
const breakdown = computed(() => statusBreakdown(inPeriod.value))
const bands = computed(() => bandStats(inPeriod.value))
const top = computed(() => topClients(inPeriod.value, 5))
const recent = computed(() => quotes.value.slice(0, 8))
const stats = computed(() => todoStats(quotes.value, lastQuoteByClient.value, now))

const subtitle = computed(() => `${PERIODS.find((item) => item.key === period.value).text}, comparado com o período anterior de igual duração.`)

const delta = (value, base, kind) => {
  if (value === null || base === null || (kind === 'pct' && !base)) {
    return null
  }

  const diff = kind === 'pct' ? ((value - base) / base) * 100 : (value - base) * 100

  if (Math.abs(diff) < 0.5) {
    return { text: 'Igual', tone: '' }
  }

  const text = `${diff > 0 ? '+' : '−'}${Math.abs(Math.round(diff))}${kind === 'pct' ? '%' : ' p.p.'}`
  return { text, tone: diff > 0 ? 't-good' : 't-bad' }
}

const kpis = computed(() => {
  const pending = stats.value.pending
  const soon = stats.value.soon.length

  return [
    { label: 'Orçamentado', value: formatCurrency(current.value.value), delta: delta(current.value.value, previous.value.value, 'pct') },
    { label: 'Aprovado', value: formatCurrency(current.value.wonValue), delta: delta(current.value.wonValue, previous.value.wonValue, 'pct') },
    { label: 'Taxa de aprovação', value: current.value.rate === null ? '—' : formatPercent(current.value.rate), delta: delta(current.value.rate, previous.value.rate, 'pp') },
    {
      label: 'Por decidir',
      value: formatCurrency(sumTotals(pending)),
      note: formatPlural(pending.length, 'orçamento pendente', 'orçamentos pendentes'),
      warn: soon ? `${soon} a expirar` : ''
    }
  ]
})

const openList = (filters) => {
  resetQuoteFilters(filters)
  router.push('/orcamentos')
}

const todo = computed(() => [
  {
    label: 'Expiram nos próximos 7 dias',
    sub: `${formatCurrency(sumTotals(stats.value.soon))} em pendentes`,
    n: stats.value.soon.length,
    tone: stats.value.soon.length ? 't-warn' : '',
    go: () => openList({ status: 'pending', validity: 'soon' })
  },
  {
    label: 'Expiraram sem resposta',
    sub: `${formatCurrency(sumTotals(stats.value.expired))}, renove ou feche`,
    n: stats.value.expired.length,
    tone: stats.value.expired.length ? 't-bad' : '',
    go: () => openList({ status: 'pending', validity: 'expired' })
  },
  {
    label: 'Aprovados por concluir',
    sub: `${formatCurrency(sumTotals(stats.value.approved))} em trabalhos aceites`,
    n: stats.value.approved.length,
    tone: '',
    go: () => openList({ status: 'approved' })
  },
  {
    label: 'Clientes sem orçamentos há 6 meses',
    sub: 'Bons candidatos a um novo contacto',
    n: stats.value.inactiveClients,
    tone: '',
    go: () => {
      resetClientFilters({ activity: 'inactive' })
      router.push('/clientes')
    }
  }
])
</script>
