const currencyFormatter = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR'
})

const compactFormatter = new Intl.NumberFormat('pt-PT', {
  notation: 'compact',
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 1
})

const DATE_STYLES = {
  short: { year: 'numeric', month: '2-digit', day: '2-digit' },
  long: { year: 'numeric', month: 'long', day: 'numeric' }
}

export const formatCurrency = (value) => {
  const amount = Number(value)
  return currencyFormatter.format(Number.isFinite(amount) ? amount : 0)
}

export const formatCompactCurrency = (value) => {
  const amount = Number(value)
  return compactFormatter.format(Number.isFinite(amount) ? amount : 0)
}

export const formatCurrencyPlain = (value) => {
  return formatCurrency(value).replace(/[  ]/g, ' ')
}

export const formatPercent = (value) => {
  return `${Math.round(Number(value) * 100)}%`
}

export const formatDate = (value, style = 'short') => {
  if (!value) {
    return ''
  }

  return new Date(value).toLocaleDateString('pt-PT', DATE_STYLES[style] || DATE_STYLES.short)
}

// Valor para <input type="date"> no fuso horário local.
export const toDateInput = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const formatPlural = (count, one, many) => {
  return `${count} ${count === 1 ? one : many}`
}

export const roundMoney = (value) => {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}
