import { onBeforeUnmount, ref } from 'vue'

const ENDPOINT = 'https://api.geoapify.com/v1/geocode/autocomplete'
const MIN_QUERY_LENGTH = 3
const DEBOUNCE_MS = 250

const toSuggestion = (feature) => {
  const props = feature.properties || {}
  const street = props.street || props.road || props.residential || props.name || ''
  const streetLine = [street, props.housenumber].filter(Boolean).join(' ').trim()
  const city = props.city || props.town || props.village || props.hamlet || props.suburb || ''

  return {
    label: streetLine || props.formatted || '',
    postal: props.postcode || props.postal_code || '',
    locality: [city, props.country].filter(Boolean).join(', ')
  }
}

export const useAddressAutocomplete = () => {
  const suggestions = ref([])
  const loading = ref(false)
  let timer = null
  let controller = null

  const cancelPending = () => {
    clearTimeout(timer)

    if (controller) {
      controller.abort()
      controller = null
    }
  }

  const clear = () => {
    cancelPending()
    suggestions.value = []
    loading.value = false
  }

  const fetchSuggestions = async (text) => {
    const apiKey = import.meta.env.VITE_GEOAPIFY_KEY

    if (!apiKey) {
      return
    }

    controller = new AbortController()
    loading.value = true

    try {
      const params = new URLSearchParams({
        text,
        filter: 'countrycode:pt',
        limit: '5',
        apiKey
      })
      const response = await fetch(`${ENDPOINT}?${params}`, { signal: controller.signal })

      if (!response.ok) {
        throw new Error(`Geoapify respondeu com ${response.status}`)
      }

      const data = await response.json()
      suggestions.value = (data.features || []).map(toSuggestion).filter((item) => item.label)
      loading.value = false
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Erro a obter sugestões de morada:', err)
        suggestions.value = []
        loading.value = false
      }
    }
  }

  const search = (text) => {
    cancelPending()

    if (!text || text.trim().length < MIN_QUERY_LENGTH) {
      suggestions.value = []
      loading.value = false
      return
    }

    timer = setTimeout(() => fetchSuggestions(text.trim()), DEBOUNCE_MS)
  }

  onBeforeUnmount(cancelPending)

  return { suggestions, loading, search, clear }
}
