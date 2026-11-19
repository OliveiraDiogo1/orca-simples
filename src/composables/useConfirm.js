import { ref } from 'vue'

const state = ref(null)
let resolver = null

const settle = (result) => {
  if (resolver) {
    resolver(result)
  }

  resolver = null
  state.value = null
}

export const useConfirm = () => {
  const confirm = (options) => {
    if (resolver) {
      resolver(false)
    }

    return new Promise((resolve) => {
      resolver = resolve
      state.value = {
        title: 'Confirmar ação',
        message: '',
        confirmLabel: 'Confirmar',
        cancelLabel: 'Cancelar',
        danger: false,
        ...options
      }
    })
  }

  return {
    state,
    confirm,
    accept: () => settle(true),
    cancel: () => settle(false)
  }
}
