import { ref } from 'vue'

const paletteOpen = ref(false)
const helpOpen = ref(false)
const clientFormState = ref({ open: false, clientId: null })

export const usePalette = () => {
  return {
    open: paletteOpen,
    show: () => { paletteOpen.value = true },
    hide: () => { paletteOpen.value = false }
  }
}

export const useHelp = () => {
  return {
    open: helpOpen,
    show: () => { helpOpen.value = true },
    hide: () => { helpOpen.value = false }
  }
}

export const useClientForm = () => {
  return {
    state: clientFormState,
    show: (clientId = null) => { clientFormState.value = { open: true, clientId } },
    hide: () => { clientFormState.value = { open: false, clientId: null } }
  }
}
