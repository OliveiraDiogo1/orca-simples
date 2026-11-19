<template>
  <div>
    <PageHeader title="Clientes" :subtitle="subtitle">
      <template #actions>
        <button type="button" class="btn primary" @click="clientForm.show()">
          <AppIcon name="plus" />
          <span class="lbl">Novo cliente</span>
        </button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <div class="search">
        <AppIcon name="search" />
        <label class="sr-only" for="c-search">Procurar clientes</label>
        <input id="c-search" v-model="search" class="field" type="search" placeholder="Nome, email, telefone ou NIF" autocomplete="off" data-search />
        <kbd>/</kbd>
      </div>
      <label class="sr-only" for="c-city">Localidade</label>
      <select id="c-city" class="field" :value="clientFilters.city" @change="setFilter('city', $event.target.value)">
        <option value="">Todas as localidades</option>
        <option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
      </select>
      <label class="sr-only" for="c-activity">Atividade</label>
      <select id="c-activity" class="field" :value="clientFilters.activity" @change="setFilter('activity', $event.target.value)">
        <option value="">Qualquer atividade</option>
        <option value="active">Com orçamentos nos últimos 6 meses</option>
        <option value="inactive">Sem orçamentos há 6 meses</option>
        <option value="none">Sem orçamentos</option>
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

    <div class="box">
      <div v-if="!loaded && loading" class="loading-rows" aria-busy="true">
        <div v-for="n in 6" :key="n" class="skeleton" style="height: 36px"></div>
      </div>

      <EmptyState v-else-if="loaded && clients.length === 0" title="Ainda não tem clientes" description="Guarde os dados uma vez e reutilize-os nos orçamentos.">
        <button type="button" class="btn primary" @click="clientForm.show()">Adicionar o primeiro cliente</button>
      </EmptyState>

      <EmptyState v-else-if="loaded && rows.length === 0" title="Nenhum cliente corresponde aos filtros" description="Altere a pesquisa ou limpe os filtros.">
        <button type="button" class="btn" @click="clearFilters">Limpar filtros</button>
      </EmptyState>

      <template v-else-if="loaded">
        <div class="table-scroll">
          <table class="t">
            <thead>
              <tr>
                <SortTh label="Nome" sort-key="name" :sort="clientFilters.sort" @sort="sort($event)" />
                <th scope="col" class="hide-sm">Contacto</th>
                <SortTh label="Localidade" sort-key="city" :sort="clientFilters.sort" cls="hide-md" @sort="sort($event)" />
                <SortTh label="Orçamentos" sort-key="count" :sort="clientFilters.sort" cls="r hide-sm" @sort="sort($event, true)" />
                <SortTh label="Valor aprovado" sort-key="value" :sort="clientFilters.sort" cls="r" @sort="sort($event, true)" />
                <SortTh label="Último" sort-key="last" :sort="clientFilters.sort" cls="hide-md" @sort="sort($event, true)" />
                <th class="w-act" scope="col"><span class="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in pageRows" :key="row.client.id" class="clickable" @click="router.push(`/clientes/${row.client.id}`)">
                <td><div class="ellipsis strong">{{ row.client.name }}</div></td>
                <td class="hide-sm"><div class="ellipsis contact">{{ row.client.email || row.client.phone || '—' }}</div></td>
                <td class="hide-md">{{ row.client.locality }}</td>
                <td class="r num hide-sm">{{ row.count }}</td>
                <td class="r num">{{ formatCurrency(row.wonValue) }}</td>
                <td class="num hide-md">
                  <span v-if="row.last" :class="{ muted: ageDays({ date: row.last }) > 180 }">{{ formatDate(row.last) }}</span>
                  <span v-else class="muted">Sem orçamentos</span>
                </td>
                <td class="w-act" @click.stop>
                  <span class="row-actions">
                    <button type="button" class="btn icon sm quiet opt" :aria-label="`Novo orçamento para ${row.client.name}`" title="Novo orçamento" @click="actions.newQuote(row.client.id)">
                      <AppIcon name="plus" />
                    </button>
                    <RowMenu :items="menuFor(row.client)" :label="`Mais ações para ${row.client.name}`" />
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationBar :total="rows.length" :page="page" :size="clientFilters.size" @update:page="clientFilters.page = $event" @update:size="setSize" />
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
import { useClientActions } from '../composables/useClientActions'
import { clientFilters, compact, resetClientFilters, sortBy } from '../composables/useListState'
import { useClientForm } from '../composables/useOverlays'
import { useStore } from '../composables/useStore'
import { formatCurrency, formatDate, formatPlural } from '../utils/format'
import { ageDays, isWon } from '../utils/orcamento'
import { normalizeText } from '../utils/text'

const router = useRouter()
const actions = useClientActions()
const clientForm = useClientForm()
const { clients, loaded, loading, quotesByClient } = useStore()

const search = ref(clientFilters.search)
let searchTimer = null

const stats = computed(() => clients.value.map((client) => {
  const own = quotesByClient.value.get(client.id) || []
  return {
    client,
    count: own.length,
    wonValue: own.filter(isWon).reduce((sum, quote) => sum + quote.total, 0),
    last: own[0]?.date || null
  }
}))

const cities = computed(() => [...new Set(clients.value.map((client) => client.locality).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt')))

const SORTERS = {
  name: (row) => row.client.name,
  city: (row) => row.client.locality || '',
  count: (row) => row.count,
  value: (row) => row.wonValue,
  last: (row) => (row.last ? row.last.getTime() : 0)
}

const rows = computed(() => {
  const filters = clientFilters
  const term = normalizeText(filters.search.trim())
  const now = Date.now()
  const { key, dir } = filters.sort
  const read = SORTERS[key]

  return stats.value
    .filter(({ client, last }) => {
      if (term && ![client.name, client.email, client.phone, client.nif].some((value) => normalizeText(value).includes(term))) {
        return false
      }

      if (filters.city && client.locality !== filters.city) {
        return false
      }

      const idle = last ? Math.floor((now - last.getTime()) / 86400000) : null

      if (filters.activity === 'active' && !(idle !== null && idle <= 180)) { return false }
      if (filters.activity === 'inactive' && !(idle !== null && idle > 180)) { return false }
      if (filters.activity === 'none' && last) { return false }

      return true
    })
    .sort((a, b) => {
      const x = read(a)
      const y = read(b)
      return (typeof x === 'string' ? x.localeCompare(y, 'pt') : x - y) * dir
    })
})

const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / clientFilters.size)))
const page = computed(() => Math.min(clientFilters.page, pages.value))
const pageRows = computed(() => rows.value.slice((page.value - 1) * clientFilters.size, page.value * clientFilters.size))

const subtitle = computed(() => {
  if (!loaded.value) {
    return ''
  }

  const total = formatPlural(clients.value.length, 'cliente', 'clientes')
  return rows.value.length === clients.value.length ? total : `${rows.value.length} de ${total}`
})

const activityLabels = {
  active: 'Com orçamentos nos últimos 6 meses',
  inactive: 'Sem orçamentos há 6 meses',
  none: 'Sem orçamentos'
}

const chips = computed(() => {
  const list = []
  const filters = clientFilters

  if (filters.search) { list.push({ key: 'search', label: `Contém “${filters.search}”`, clear: () => { search.value = ''; setFilter('search', '') } }) }
  if (filters.city) { list.push({ key: 'city', label: filters.city, clear: () => setFilter('city', '') }) }
  if (filters.activity) { list.push({ key: 'activity', label: activityLabels[filters.activity], clear: () => setFilter('activity', '') }) }

  return list
})

const setFilter = (key, value) => {
  clientFilters[key] = value
  clientFilters.page = 1
}

const clearFilters = () => {
  search.value = ''
  resetClientFilters({ sort: clientFilters.sort, size: clientFilters.size })
}

const sort = (key, numeric = false) => sortBy(clientFilters, key, numeric)

const setSize = (size) => {
  clientFilters.size = size
  clientFilters.page = 1
}

const menuFor = (client) => [
  { icon: 'users', label: 'Abrir', run: () => router.push(`/clientes/${client.id}`) },
  { icon: 'plus', label: 'Novo orçamento', run: () => actions.newQuote(client.id) },
  { icon: 'pencil', label: 'Editar', run: () => actions.edit(client.id) },
  '-',
  { icon: 'trash', label: 'Eliminar', danger: true, run: () => actions.remove(client) }
]

watch(search, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => setFilter('search', value), 150)
})

onMounted(() => {
  search.value = clientFilters.search
})
</script>
