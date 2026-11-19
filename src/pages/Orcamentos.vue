<template>
  <div>
    <PageHeader title="Orçamentos" :subtitle="subtitle">
      <template #actions>
        <button type="button" class="btn" :disabled="rows.length === 0" @click="actions.exportCsv(rows)">
          <AppIcon name="download" />
          <span class="lbl">Exportar CSV</span>
        </button>
        <router-link to="/orcamento/novo" class="btn primary">
          <AppIcon name="plus" />
          <span class="lbl">Novo orçamento</span>
        </router-link>
      </template>
    </PageHeader>

    <div class="tabs" role="tablist" aria-label="Filtrar por estado">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        role="tab"
        type="button"
        :aria-selected="quoteFilters.status === tab.key"
        @click="setFilter('status', tab.key)"
      >
        {{ tab.label }}<span class="n num">{{ counts[tab.key] }}</span>
      </button>
    </div>

    <div v-show="selected.size === 0" class="toolbar">
      <div class="search">
        <AppIcon name="search" />
        <label class="sr-only" for="q-search">Procurar orçamentos</label>
        <input id="q-search" v-model="search" class="field" type="search" placeholder="Cliente ou número" autocomplete="off" data-search />
        <kbd>/</kbd>
      </div>
      <label class="sr-only" for="q-period">Data de emissão</label>
      <select id="q-period" class="field" :value="quoteFilters.period" @change="setFilter('period', $event.target.value)">
        <option value="">Qualquer data</option>
        <option value="30">Últimos 30 dias</option>
        <option value="90">Últimos 90 dias</option>
        <option value="year">Este ano</option>
      </select>
      <label class="sr-only" for="q-validity">Validade</label>
      <select id="q-validity" class="field" :value="quoteFilters.validity" @change="setFilter('validity', $event.target.value)">
        <option value="">Qualquer validade</option>
        <option value="soon">Expira em 7 dias</option>
        <option value="expired">Expirados</option>
      </select>
      <label class="sr-only" for="q-value">Valor</label>
      <select id="q-value" class="field hide-sm" :value="quoteFilters.value" @change="setFilter('value', $event.target.value)">
        <option value="">Qualquer valor</option>
        <option v-for="band in BANDS" :key="band.key" :value="band.key">{{ band.label }}</option>
      </select>
      <span class="grow"></span>
      <button type="button" class="btn icon quiet hide-sm" :aria-pressed="compact" aria-label="Linhas compactas" title="Linhas compactas" @click="compact = !compact">
        <AppIcon name="rows" />
      </button>
    </div>

    <div v-if="chips.length" class="chips">
      <span v-for="chip in chips" :key="chip.key" class="chip">
        {{ chip.label }}
        <button type="button" :aria-label="`Remover filtro ${chip.label}`" @click="chip.clear()"><AppIcon name="x" size="i i-xs" /></button>
      </span>
      <button type="button" class="btn sm quiet" @click="clearFilters">Limpar filtros</button>
    </div>

    <div v-if="selected.size" class="bulk on" role="region" aria-label="Ações em massa">
      <b class="num">{{ formatPlural(selected.size, 'selecionado', 'selecionados') }}</b>
      <span class="grow"></span>
      <button type="button" class="btn" @click="bulkStatus('approved')">Marcar como aprovados</button>
      <button type="button" class="btn" @click="bulkStatus('completed')">Marcar como concluídos</button>
      <button type="button" class="btn" @click="actions.exportCsv(selectedRows)">Exportar</button>
      <button type="button" class="btn" @click="bulkDelete">Eliminar</button>
      <button type="button" class="btn icon" aria-label="Limpar seleção" @click="selected = new Set()"><AppIcon name="x" /></button>
    </div>

    <div class="box">
      <div v-if="!loaded && loading" class="loading-rows" aria-busy="true">
        <div v-for="n in 6" :key="n" class="skeleton" style="height: 36px"></div>
      </div>

      <EmptyState v-else-if="loaded && quotes.length === 0" title="Ainda não tem orçamentos" description="Crie o primeiro para começar.">
        <router-link to="/orcamento/novo" class="btn primary">Novo orçamento</router-link>
      </EmptyState>

      <EmptyState v-else-if="loaded && rows.length === 0" title="Nenhum orçamento corresponde aos filtros" description="Altere a pesquisa ou limpe os filtros.">
        <button type="button" class="btn" @click="clearFilters">Limpar filtros</button>
      </EmptyState>

      <template v-else-if="loaded">
        <div class="table-scroll">
          <table class="t">
            <thead>
              <tr>
                <th class="w-chk hide-sm" scope="col">
                  <input ref="allBox" type="checkbox" aria-label="Selecionar todos nesta página" :checked="allSelected" @change="toggleAll($event.target.checked)" />
                </th>
                <SortTh label="Nº" sort-key="number" :sort="quoteFilters.sort" cls="hide-sm" @sort="sort($event, true)" />
                <SortTh label="Cliente" sort-key="client" :sort="quoteFilters.sort" @sort="sort($event)" />
                <SortTh label="Emitido" sort-key="date" :sort="quoteFilters.sort" cls="hide-sm" @sort="sort($event, true)" />
                <SortTh label="Validade" sort-key="validity" :sort="quoteFilters.sort" cls="hide-md" @sort="sort($event)" />
                <SortTh label="Estado" sort-key="status" :sort="quoteFilters.sort" @sort="sort($event)" />
                <SortTh label="Valor" sort-key="total" :sort="quoteFilters.sort" cls="r" @sort="sort($event, true)" />
                <th class="w-act" scope="col"><span class="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="quote in pageRows"
                :key="quote.id"
                class="clickable"
                :aria-selected="selected.has(quote.id)"
                @click="open(quote)"
              >
                <td class="w-chk hide-sm" @click.stop>
                  <input type="checkbox" :aria-label="`Selecionar ${formatNumber(quote)}`" :checked="selected.has(quote.id)" @change="toggle(quote.id, $event.target.checked)" />
                </td>
                <td class="id num hide-sm">{{ formatNumber(quote) }}</td>
                <td><div class="ellipsis strong">{{ quote.client_name }}</div></td>
                <td class="num hide-sm">{{ formatDate(quote.date) }}</td>
                <td class="num hide-md"><ValidityText :quote="quote" /></td>
                <td><StatusMark :status="quote.status" /></td>
                <td class="r num strong">{{ formatCurrency(quote.total) }}</td>
                <td class="w-act" @click.stop>
                  <span class="row-actions">
                    <button type="button" class="btn icon sm quiet opt" :aria-label="`Descarregar PDF de ${formatNumber(quote)}`" title="Descarregar PDF" @click="actions.downloadPdf(quote.id)">
                      <AppIcon name="download" />
                    </button>
                    <button type="button" class="btn icon sm quiet opt" :aria-label="`Duplicar ${formatNumber(quote)}`" title="Duplicar" @click="actions.duplicate(quote.id)">
                      <AppIcon name="copy" />
                    </button>
                    <RowMenu :items="menuFor(quote)" :label="`Mais ações para ${formatNumber(quote)}`" />
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationBar :total="rows.length" :page="page" :size="quoteFilters.size" @update:page="quoteFilters.page = $event" @update:size="setSize" />
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import PaginationBar from '../components/PaginationBar.vue'
import RowMenu from '../components/RowMenu.vue'
import SortTh from '../components/SortTh.vue'
import StatusMark from '../components/StatusMark.vue'
import ValidityText from '../components/ValidityText.vue'
import { compact, quoteFilters, resetQuoteFilters, sortBy } from '../composables/useListState'
import { useQuoteActions } from '../composables/useQuoteActions'
import { useStore } from '../composables/useStore'
import { BANDS, sumTotals } from '../utils/analytics'
import { formatCurrency, formatDate, formatPlural } from '../utils/format'
import { STATUS_ORDER, ageDays, daysLeft, formatNumber, validityState } from '../utils/orcamento'
import { normalizeText } from '../utils/text'

const router = useRouter()
const actions = useQuoteActions()
const { quotes, loaded, loading } = useStore()

const selected = ref(new Set())
const allBox = ref(null)
const search = ref(quoteFilters.search)
let searchTimer = null

const tabs = [
  { key: '', label: 'Todos' },
  { key: 'pending', label: 'Pendentes' },
  { key: 'approved', label: 'Aprovados' },
  { key: 'completed', label: 'Concluídos' },
  { key: 'rejected', label: 'Rejeitados' }
]

const counts = computed(() => {
  const result = { '': quotes.value.length }
  STATUS_ORDER.forEach((status) => { result[status] = quotes.value.filter((quote) => quote.status === status).length })
  return result
})

const matches = (quote, now) => {
  const filters = quoteFilters
  const term = normalizeText(filters.search.trim())

  if (filters.status && quote.status !== filters.status) {
    return false
  }

  if (term && !normalizeText(quote.client_name).includes(term) && !normalizeText(formatNumber(quote)).includes(term)) {
    return false
  }

  if (filters.period === '30' && ageDays(quote, now) > 30) {
    return false
  }

  if (filters.period === '90' && ageDays(quote, now) > 90) {
    return false
  }

  if (filters.period === 'year' && quote.date.getFullYear() !== new Date(now).getFullYear()) {
    return false
  }

  const kind = validityState(quote, now).kind

  if (filters.validity === 'soon' && kind !== 'soon') {
    return false
  }

  if (filters.validity === 'expired' && kind !== 'expired') {
    return false
  }

  if (filters.value) {
    const band = BANDS.find((item) => item.key === filters.value)

    if (band && (quote.total < band.min || quote.total >= band.max)) {
      return false
    }
  }

  return true
}

const SORTERS = {
  number: (quote) => quote.number || 0,
  client: (quote) => quote.client_name,
  date: (quote) => quote.date.getTime(),
  validity: (quote) => (quote.status === 'pending' ? daysLeft(quote) : 99999),
  status: (quote) => STATUS_ORDER.indexOf(quote.status),
  total: (quote) => quote.total
}

const rows = computed(() => {
  const now = Date.now()
  const { key, dir } = quoteFilters.sort
  const read = SORTERS[key]

  return quotes.value.filter((quote) => matches(quote, now)).sort((a, b) => {
    const x = read(a)
    const y = read(b)
    return (typeof x === 'string' ? x.localeCompare(y, 'pt') : x - y) * dir
  })
})

const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / quoteFilters.size)))
const page = computed(() => Math.min(quoteFilters.page, pages.value))
const pageRows = computed(() => rows.value.slice((page.value - 1) * quoteFilters.size, page.value * quoteFilters.size))
const selectedRows = computed(() => quotes.value.filter((quote) => selected.value.has(quote.id)))
const allSelected = computed(() => pageRows.value.length > 0 && pageRows.value.every((quote) => selected.value.has(quote.id)))

const subtitle = computed(() => {
  if (!loaded.value) {
    return ''
  }

  return `${formatPlural(rows.value.length, 'orçamento', 'orçamentos')}, ${formatCurrency(sumTotals(rows.value))} sem IVA`
})

const periodLabels = { 30: 'Últimos 30 dias', 90: 'Últimos 90 dias', year: 'Este ano' }
const validityLabels = { soon: 'Expira em 7 dias', expired: 'Expirados' }

const chips = computed(() => {
  const list = []
  const filters = quoteFilters

  if (filters.search) { list.push({ key: 'search', label: `Contém “${filters.search}”`, clear: () => { search.value = ''; setFilter('search', '') } }) }
  if (filters.period) { list.push({ key: 'period', label: periodLabels[filters.period], clear: () => setFilter('period', '') }) }
  if (filters.validity) { list.push({ key: 'validity', label: validityLabels[filters.validity], clear: () => setFilter('validity', '') }) }
  if (filters.value) { list.push({ key: 'value', label: BANDS.find((band) => band.key === filters.value)?.label || filters.value, clear: () => setFilter('value', '') }) }

  return list
})

const setFilter = (key, value) => {
  quoteFilters[key] = value
  quoteFilters.page = 1
}

const clearFilters = () => {
  search.value = ''
  resetQuoteFilters({ status: quoteFilters.status, sort: quoteFilters.sort, size: quoteFilters.size })
}

const sort = (key, numeric = false) => sortBy(quoteFilters, key, numeric)

const setSize = (size) => {
  quoteFilters.size = size
  quoteFilters.page = 1
}

const toggle = (id, checked) => {
  const next = new Set(selected.value)
  checked ? next.add(id) : next.delete(id)
  selected.value = next
}

const toggleAll = (checked) => {
  const next = new Set(selected.value)
  pageRows.value.forEach((quote) => (checked ? next.add(quote.id) : next.delete(quote.id)))
  selected.value = next
}

const open = (quote) => router.push(`/orcamento/${quote.id}`)

const menuFor = (quote) => [
  { icon: 'doc', label: 'Abrir', run: () => open(quote) },
  { icon: 'pencil', label: 'Editar', run: () => router.push(`/orcamento/editar/${quote.id}`) },
  { icon: 'copy', label: 'Duplicar', run: () => actions.duplicate(quote.id) },
  { icon: 'download', label: 'Descarregar PDF', run: () => actions.downloadPdf(quote.id) },
  '-',
  { icon: 'trash', label: 'Eliminar', danger: true, run: () => actions.remove([quote.id]) }
]

const bulkStatus = async (status) => {
  const ok = await actions.changeStatus([...selected.value], status)

  if (ok) {
    selected.value = new Set()
  }
}

const bulkDelete = async () => {
  const ok = await actions.remove([...selected.value])

  if (ok) {
    selected.value = new Set()
  }
}

watch(search, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => setFilter('search', value), 150)
})

watch(rows, (list) => {
  const visible = new Set(list.map((quote) => quote.id))
  const next = new Set([...selected.value].filter((id) => visible.has(id)))

  if (next.size !== selected.value.size) {
    selected.value = next
  }
})

watch([selected, pageRows], () => {
  if (allBox.value) {
    const count = pageRows.value.filter((quote) => selected.value.has(quote.id)).length
    allBox.value.indeterminate = count > 0 && count < pageRows.value.length
  }
}, { flush: 'post' })

onMounted(() => {
  search.value = quoteFilters.search
})
</script>
