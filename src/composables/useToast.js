import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

const remove = (id) => {
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

// A ação opcional, por exemplo "Anular", mantém o aviso visível durante mais tempo.
const push = (type, message, action = null, duration = 4000) => {
  const id = nextId++
  toasts.value.push({ id, type, message, action })

  const timeout = action ? Math.max(duration, 7000) : duration

  if (timeout > 0) {
    setTimeout(() => remove(id), timeout)
  }

  return id
}

export const useToast = () => {
  return {
    toasts,
    remove,
    success: (message, action) => push('success', message, action),
    error: (message) => push('error', message, null, 7000),
    info: (message, action) => push('info', message, action)
  }
}
