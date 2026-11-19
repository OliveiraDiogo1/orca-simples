<template>
  <dialog ref="dialogRef" class="cmd" aria-label="Procurar e executar" @close="hide" @click="onBackdropClick">
    <div class="cmd-in">
      <AppIcon name="search" />
      <label class="sr-only" for="cmd-input">Procurar</label>
      <input
        id="cmd-input"
        ref="inputRef"
        v-model="query"
        placeholder="Procurar clientes, orçamentos ou ações"
        role="combobox"
        aria-expanded="true"
        aria-controls="cmd-list"
        :aria-activedescendant="items.length ? `cmd-${index}` : undefined"
        autocomplete="off"
        @keydown="onKeydown"
      />
      <kbd>Esc</kbd>
    </div>
    <ul id="cmd-list" class="cmd-list" role="listbox">
      <template v-for="(item, i) in items" :key="`${item.group}-${item.label}-${i}`">
        <li v-if="i === 0 || items[i - 1].group !== item.group" class="cmd-group" role="presentation">{{ item.group }}</li>
        <li :id="`cmd-${i}`" class="cmd-item" role="option" :aria-selected="i === index" @mousemove="index = i" @click="run(item)">
          <span>{{ item.label }}</span>
          <small v-if="item.hint" class="num">{{ item.hint }}</small>
        </li>
      </template>
      <li v-if="items.length === 0" class="cmd-group" role="presentation">Sem resultados</li>
    </ul>
    <div class="cmd-foot">
      <span><kbd>↑</kbd> <kbd>↓</kbd> navegar</span>
      <span><kbd>Enter</kbd> abrir</span>
      <span><kbd>Esc</kbd> fechar</span>
    </div>
  </dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { resetQuoteFilters } from '../composables/useListState'
import { useClientForm, usePalette } from '../composables/useOverlays'
import { useStore } from '../composables/useStore'
import { formatCurrency } from '../utils/format'
import { formatNumber } from '../utils/orcamento'
import { normalizeText } from '../utils/text'

const router = useRouter()
const store = useStore()
const clientForm = useClientForm()
const { open, hide } = usePalette()

const dialogRef = ref(null)
const inputRef = ref(null)
const query = ref('')
const index = ref(0)

const go = (path, filters = null) => () => {
  if (filters) {
    resetQuoteFilters(filters)
  }

  router.push(path)
}

const items = computed(() => {
  const term = normalizeText(query.value.trim())
  const actions = [
    { group: 'Ações', label: 'Novo orçamento', hint: 'N', run: go('/orcamento/novo') },
    { group: 'Ações', label: 'Novo cliente', run: () => clientForm.show() },
    { group: 'Ir para', label: 'Painel', hint: 'G P', run: go('/dashboard') },
    { group: 'Ir para', label: 'Orçamentos', hint: 'G O', run: go('/orcamentos') },
    { group: 'Ir para', label: 'Orçamentos pendentes', run: go('/orcamentos', { status: 'pending' }) },
    { group: 'Ir para', label: 'Clientes', hint: 'G C', run: go('/clientes') }
  ].filter((item) => !term || normalizeText(item.label).includes(term))

  if (!term) {
    return actions
  }

  const clients = store.clients.value
    .filter((client) => [client.name, client.email, client.nif, client.locality].some((value) => normalizeText(value).includes(term)))
    .slice(0, 6)
    .map((client) => ({ group: 'Clientes', label: client.name, hint: client.locality, run: go(`/clientes/${client.id}`) }))

  const quotes = store.quotes.value
    .filter((quote) => normalizeText(formatNumber(quote)).includes(term) || normalizeText(quote.client_name).includes(term))
    .slice(0, 6)
    .map((quote) => ({ group: 'Orçamentos', label: `${formatNumber(quote)}  ${quote.client_name}`, hint: formatCurrency(quote.total), run: go(`/orcamento/${quote.id}`) }))

  return [...actions, ...clients, ...quotes]
})

watch(items, () => { index.value = Math.min(index.value, Math.max(0, items.value.length - 1)) })
watch(query, () => { index.value = 0 })

watch(open, async (value) => {
  const dialog = dialogRef.value

  if (value && !dialog.open) {
    query.value = ''
    index.value = 0
    dialog.showModal()
    await nextTick()
    inputRef.value?.focus()
  } else if (!value && dialog.open) {
    dialog.close()
  }
})

const run = (item) => {
  hide()
  item?.run()
}

const onKeydown = (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    index.value = Math.min(items.value.length - 1, index.value + 1)
    document.getElementById(`cmd-${index.value}`)?.scrollIntoView({ block: 'nearest' })
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    index.value = Math.max(0, index.value - 1)
    document.getElementById(`cmd-${index.value}`)?.scrollIntoView({ block: 'nearest' })
  } else if (event.key === 'Enter') {
    event.preventDefault()
    run(items.value[index.value])
  }
}

const onBackdropClick = (event) => {
  if (event.target === dialogRef.value) {
    hide()
  }
}
</script>
