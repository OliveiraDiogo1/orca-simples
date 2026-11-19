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

const NAME_PARTICLES = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'em', 'na', 'no', 'nas', 'nos'])

const upperFirst = (word) => {
  return word.charAt(0).toLocaleUpperCase('pt-PT') + word.slice(1)
}

const isAllLowercase = (word) => {
  return word === word.toLocaleLowerCase('pt-PT')
}

export const formatProperName = (value) => {
  const text = String(value ?? '').replace(/[ \t]+/g, ' ')

  return text.replace(/[^\s-]+/g, (word, offset) => {
    if (!isAllLowercase(word) || !/\p{L}/u.test(word)) {
      return word
    }

    if (offset > 0 && NAME_PARTICLES.has(word)) {
      return word
    }

    return upperFirst(word)
  })
}

export const formatSentences = (value) => {
  const text = String(value ?? '').replace(/[ \t]+/g, ' ')

  return text.replace(/(^|[.!?]\s+|\n\s*)(\p{Ll}[^\s]*)/gu, (match, prefix, word) => {
    return isAllLowercase(word) ? prefix + upperFirst(word) : match
  })
}
