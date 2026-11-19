import { formatProperName, formatSentences } from '../utils/text'

const FORMATTERS = {
  name: formatProperName,
  sentence: formatSentences
}

const handlers = new WeakMap()

export const vTidy = {
  mounted(el, binding) {
    const format = FORMATTERS[binding.arg]

    if (!format) {
      return
    }

    const onBlur = () => {
      const formatted = format(el.value)

      if (formatted !== el.value) {
        el.value = formatted
        el.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }

    handlers.set(el, onBlur)
    el.addEventListener('blur', onBlur)
  },
  unmounted(el) {
    el.removeEventListener('blur', handlers.get(el))
    handlers.delete(el)
  }
}
