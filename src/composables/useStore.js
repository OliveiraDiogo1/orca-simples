import { computed, ref } from 'vue'
import { getCurrentUserId, supabase } from '../lib/supabase'
import { groupQuotesByClient } from '../utils/analytics'
import { normalizeClient, normalizeQuote } from '../utils/orcamento'

const QUOTE_COLUMNS = 'id, number, client_id, client_name, total, status, issued_at, created_at, validity_days, decided_at'

const quotes = ref([])
const clients = ref([])
const loaded = ref(false)
const loading = ref(false)
const loadError = ref('')
const schemaOutdated = ref(false)
let pendingLoad = null

const sortQuotes = (list) => {
  return [...list].sort((a, b) => (b.date - a.date) || ((b.number || 0) - (a.number || 0)))
}

const sortClients = (list) => {
  return [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt'))
}

const reset = () => {
  quotes.value = []
  clients.value = []
  loaded.value = false
  loadError.value = ''
  schemaOutdated.value = false
}

supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') {
    reset()
  }
})

const requireUserId = async () => {
  const userId = await getCurrentUserId()

  if (!userId) {
    throw new Error('Sessão terminada.')
  }

  return userId
}

const isSchemaError = (error) => {
  return error?.code === '42703' || error?.code === 'PGRST204' || /column .* does not exist/i.test(error?.message || '')
}

const fetchEverything = async () => {
  try {
    const userId = await requireUserId()
    const [quoteResult, clientResult] = await Promise.all([
      supabase.from('orcamentos').select(QUOTE_COLUMNS).eq('user_id', userId),
      supabase.from('clientes').select('*').eq('user_id', userId)
    ])
    const error = quoteResult.error || clientResult.error

    if (error) {
      throw error
    }

    quotes.value = sortQuotes(quoteResult.data.map(normalizeQuote))
    clients.value = sortClients(clientResult.data.map(normalizeClient))
    loaded.value = true
    loadError.value = ''
    schemaOutdated.value = false
  } catch (err) {
    console.error('Erro ao carregar os dados:', err)
    schemaOutdated.value = isSchemaError(err)
    loadError.value = schemaOutdated.value
      ? 'A base de dados precisa de ser atualizada. Execute supabase/schema.sql no SQL Editor do Supabase.'
      : 'Não foi possível carregar os dados. Atualize a página para tentar novamente.'
  }
}

const load = async (force = false) => {
  if (loaded.value && !force) {
    return
  }

  if (!pendingLoad) {
    loading.value = true
    pendingLoad = fetchEverything().finally(() => {
      loading.value = false
      pendingLoad = null
    })
  }

  return pendingLoad
}

const upsertQuote = (row) => {
  const next = normalizeQuote(row)
  const rest = quotes.value.filter((quote) => quote.id !== next.id)
  quotes.value = sortQuotes([...rest, next])
  return next
}

const upsertClient = (row) => {
  const next = normalizeClient(row)
  const rest = clients.value.filter((client) => client.id !== next.id)
  clients.value = sortClients([...rest, next])
  return next
}

const fetchQuote = async (id) => {
  const userId = await requireUserId()
  const { data, error } = await supabase.from('orcamentos').select('*').eq('id', id).eq('user_id', userId).maybeSingle()

  if (error) {
    throw error
  }

  return data
}

const saveQuote = async (payload, id = null) => {
  const userId = await requireUserId()
  const query = id
    ? supabase.from('orcamentos').update(payload).eq('id', id).eq('user_id', userId)
    : supabase.from('orcamentos').insert({ ...payload, user_id: userId, status: 'pending' })
  const { data, error } = await query.select(QUOTE_COLUMNS).single()

  if (error) {
    throw error
  }

  return upsertQuote(data)
}

const setStatus = async (ids, status) => {
  const userId = await requireUserId()
  const previous = ids.map((id) => [id, quotes.value.find((quote) => quote.id === id)?.status])
  const { data, error } = await supabase.from('orcamentos').update({ status }).in('id', ids).eq('user_id', userId).select(QUOTE_COLUMNS)

  if (error) {
    throw error
  }

  data.forEach(upsertQuote)
  return previous
}

const restoreStatuses = async (previous) => {
  const groups = new Map()

  previous.forEach(([id, status]) => {
    if (status) {
      groups.set(status, [...(groups.get(status) || []), id])
    }
  })

  for (const [status, ids] of groups) {
    await setStatus(ids, status)
  }
}

const deleteQuotes = async (ids) => {
  const userId = await requireUserId()
  const { data: rows, error: readError } = await supabase.from('orcamentos').select('*').in('id', ids).eq('user_id', userId)

  if (readError) {
    throw readError
  }

  const { error } = await supabase.from('orcamentos').delete().in('id', ids).eq('user_id', userId)

  if (error) {
    throw error
  }

  quotes.value = quotes.value.filter((quote) => !ids.includes(quote.id))
  return rows
}

const restoreQuotes = async (rows) => {
  const { data, error } = await supabase.from('orcamentos').insert(rows).select(QUOTE_COLUMNS)

  if (error) {
    throw error
  }

  data.forEach(upsertQuote)
}

const saveClient = async (payload, id = null) => {
  const userId = await requireUserId()
  const query = id
    ? supabase.from('clientes').update(payload).eq('id', id).eq('user_id', userId)
    : supabase.from('clientes').insert({ ...payload, user_id: userId })
  const { data, error } = await query.select('*').single()

  if (error) {
    throw error
  }

  return upsertClient(data)
}

const deleteClient = async (id) => {
  const userId = await requireUserId()
  const client = clients.value.find((item) => item.id === id)
  const linked = quotes.value.filter((quote) => quote.client_id === id).map((quote) => quote.id)
  const { error } = await supabase.from('clientes').delete().eq('id', id).eq('user_id', userId)

  if (error) {
    throw error
  }

  clients.value = clients.value.filter((item) => item.id !== id)
  quotes.value = quotes.value.map((quote) => (quote.client_id === id ? { ...quote, client_id: null } : quote))
  return { client, linked }
}

const restoreClient = async ({ client, linked }) => {
  const { company, ...row } = client
  const { data, error } = await supabase.from('clientes').insert(row).select('*').single()

  if (error) {
    throw error
  }

  upsertClient(data)

  if (linked.length) {
    const userId = await requireUserId()
    const { data: relinked, error: linkError } = await supabase.from('orcamentos').update({ client_id: data.id }).in('id', linked).eq('user_id', userId).select(QUOTE_COLUMNS)

    if (linkError) {
      throw linkError
    }

    relinked.forEach(upsertQuote)
  }
}

const quotesByClient = computed(() => groupQuotesByClient(quotes.value, clients.value))

const lastQuoteByClient = computed(() => {
  const map = new Map()

  quotesByClient.value.forEach((list, id) => {
    map.set(id, list[0].date)
  })

  return map
})

const pendingCount = computed(() => quotes.value.filter((quote) => quote.status === 'pending').length)

export const useStore = () => {
  const quotesOfClient = (client) => quotesByClient.value.get(client.id) || []
  const clientById = (id) => clients.value.find((client) => client.id === id) || null

  return {
    quotes,
    clients,
    loaded,
    loading,
    loadError,
    schemaOutdated,
    quotesByClient,
    lastQuoteByClient,
    pendingCount,
    load,
    reset,
    fetchQuote,
    saveQuote,
    setStatus,
    restoreStatuses,
    deleteQuotes,
    restoreQuotes,
    saveClient,
    deleteClient,
    restoreClient,
    clientById,
    quotesOfClient
  }
}
