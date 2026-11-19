import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useHelp, usePalette } from './useOverlays'

const GO_TARGETS = { p: '/dashboard', o: '/orcamentos', c: '/clientes' }

export const useShortcuts = () => {
  const router = useRouter()
  const palette = usePalette()
  const help = useHelp()
  let lastKey = ''
  let timer = null

  const isTyping = () => {
    const element = document.activeElement
    return /INPUT|TEXTAREA|SELECT/.test(element?.tagName || '') || Boolean(element?.isContentEditable)
  }

  const onKeydown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      palette.show()
      return
    }

    if (isTyping() || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) {
      return
    }

    const key = event.key.toLowerCase()

    if (event.key === '/') {
      const input = document.querySelector('[data-search]')

      if (input) {
        event.preventDefault()
        input.focus()
      }
    } else if (key === 'n') {
      event.preventDefault()
      router.push('/orcamento/novo')
    } else if (event.key === '?') {
      help.show()
    } else if (lastKey === 'g' && GO_TARGETS[key]) {
      router.push(GO_TARGETS[key])
      lastKey = ''
      return
    }

    lastKey = key
    clearTimeout(timer)
    timer = setTimeout(() => { lastKey = '' }, 800)
  }

  onMounted(() => document.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKeydown)
    clearTimeout(timer)
  })
}
