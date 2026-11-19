import { ref, watch } from 'vue'

const STORAGE_KEY = 'theme'

const readInitialTheme = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      return stored === 'dark'
    }
  } catch {
    // localStorage indisponível: usa a preferência do sistema
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const isDark = ref(readInitialTheme())

const applyTheme = (dark) => {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

applyTheme(isDark.value)

watch(isDark, (dark) => {
  applyTheme(dark)

  try {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {
    // preferência não persistida
  }
})

export const useDarkMode = () => {
  const toggleDark = () => {
    isDark.value = !isDark.value
  }

  return { isDark, toggleDark }
}
