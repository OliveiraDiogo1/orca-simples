import { reactive, ref, watch } from 'vue'

const DENSITY_KEY = 'compact'

const quoteDefaults = () => ({
  status: '',
  search: '',
  period: '',
  validity: '',
  value: '',
  sort: { key: 'date', dir: -1 },
  page: 1,
  size: 25
})

const clientDefaults = () => ({
  search: '',
  city: '',
  activity: '',
  sort: { key: 'name', dir: 1 },
  page: 1,
  size: 25
})

// Mantidos fora dos componentes para que filtros e página sobrevivam à navegação.
export const quoteFilters = reactive(quoteDefaults())
export const clientFilters = reactive(clientDefaults())

export const resetQuoteFilters = (overrides = {}) => {
  Object.assign(quoteFilters, quoteDefaults(), overrides)
}

export const resetClientFilters = (overrides = {}) => {
  Object.assign(clientFilters, clientDefaults(), overrides)
}

const readCompact = () => {
  try {
    return localStorage.getItem(DENSITY_KEY) === '1'
  } catch {
    return false
  }
}

export const compact = ref(readCompact())

document.body.classList.toggle('compact', compact.value)

watch(compact, (value) => {
  document.body.classList.toggle('compact', value)

  try {
    localStorage.setItem(DENSITY_KEY, value ? '1' : '0')
  } catch {
    // preferência não persistida
  }
})

export const sortBy = (state, key, numeric = false) => {
  const sameKey = state.sort.key === key
  state.sort = { key, dir: sameKey ? -state.sort.dir : numeric ? -1 : 1 }
  state.page = 1
}
