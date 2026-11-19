export const MIN_PASSWORD_LENGTH = 6

export const validatePassword = (password, confirmation) => {
  if (password !== confirmation) {
    return 'As palavras-passe não coincidem.'
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return `A palavra-passe deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`
  }

  return ''
}

// Só aceita caminhos internos, para evitar redirecionamentos para sites externos.
export const getSafeRedirect = (value, fallback = '/dashboard') => {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return fallback
  }

  return value
}

// NIF português: 9 dígitos e dígito de controlo (módulo 11). Vazio é válido.
export const isValidNif = (value) => {
  const nif = String(value || '').replace(/\s/g, '')

  if (nif === '') {
    return true
  }

  if (!/^\d{9}$/.test(nif)) {
    return false
  }

  const sum = nif
    .slice(0, 8)
    .split('')
    .reduce((total, digit, index) => total + Number(digit) * (9 - index), 0)
  const check = 11 - (sum % 11)
  const expected = check >= 10 ? 0 : check

  return expected === Number(nif[8])
}

export const isValidEmail = (value) => {
  return value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
