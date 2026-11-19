export const normalizeText = (value) => {
  return String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export const initialsOf = (name) => {
  const parts = String(name || '').split(/\s+/).filter((part) => /^[A-Za-zÀ-ÿ]/.test(part))
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?'
}

export const capitalize = (value) => {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
