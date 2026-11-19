import { roundMoney } from './format.js'

const DAY_MS = 86400000

export const VAT_RATE = 0.23
export const DEFAULT_VALIDITY_DAYS = 30
export const VALIDITY_OPTIONS = [15, 30, 60, 90]

export const STATUS_ORDER = ['pending', 'approved', 'completed', 'rejected']

export const STATUS_LABELS = {
  pending: 'Pendente',
  approved: 'Aprovado',
  completed: 'Concluído',
  rejected: 'Rejeitado'
}

export const STATUS_OPTIONS = STATUS_ORDER.map((value) => ({ value, label: STATUS_LABELS[value] }))

export const getStatusLabel = (status) => {
  return STATUS_LABELS[status] || status || ''
}

export const isWon = (quote) => {
  return quote.status === 'approved' || quote.status === 'completed'
}

export const createEmptyItem = () => {
  return { description: '', quantity: 1, unit_price: 0 }
}

export const calcItemSubtotal = (item) => {
  return roundMoney(Number(item?.quantity || 0) * Number(item?.unit_price || 0))
}

export const calcItemsTotal = (items = []) => {
  return roundMoney(items.reduce((sum, item) => sum + calcItemSubtotal(item), 0))
}

// Um orçamento guardado só com um valor final tem itens sem subtotal e total positivo.
export const isTotalMode = (items, total) => {
  return calcItemsTotal(items || []) <= 0 && Number(total || 0) > 0
}

export const calcVat = (total) => {
  return roundMoney(Number(total || 0) * VAT_RATE)
}

export const calcGross = (total) => {
  return roundMoney(Number(total || 0) + calcVat(total))
}

export const shortId = (id) => {
  return id ? String(id).substring(0, 8).toUpperCase() : '---'
}

export const formatNumber = (quote) => {
  if (quote?.number) {
    return `ORC-${String(quote.number).padStart(4, '0')}`
  }

  return shortId(quote?.id)
}

export const sanitizeFileName = (value) => {
  return String(value || '').replace(/[^a-z0-9]/gi, '_')
}

const dayOf = (value) => String(value).slice(0, 10)

export const normalizeQuote = (row) => {
  return {
    ...row,
    total: Number(row.total || 0),
    date: new Date(`${dayOf(row.issued_at || row.created_at)}T12:00:00`),
    validity: Number(row.validity_days || DEFAULT_VALIDITY_DAYS),
    decidedAt: row.decided_at ? new Date(row.decided_at) : null
  }
}

export const normalizeClient = (row) => {
  return { ...row, company: Boolean(row.is_company) }
}

export const ageDays = (quote, now = Date.now()) => {
  return Math.floor((now - quote.date.getTime()) / DAY_MS)
}

export const validUntil = (quote) => {
  return new Date(quote.date.getTime() + quote.validity * DAY_MS)
}

export const daysLeft = (quote, now = Date.now()) => {
  return quote.validity - ageDays(quote, now)
}

// Só os pendentes têm validade a correr: os respondidos já não dependem dela.
export const validityState = (quote, now = Date.now()) => {
  if (quote.status !== 'pending') {
    return { kind: 'done', days: null }
  }

  const days = daysLeft(quote, now)

  if (days < 0) {
    return { kind: 'expired', days: -days }
  }

  return { kind: days <= 7 ? 'soon' : 'ok', days }
}

export const decisionDays = (quote) => {
  if (!quote.decidedAt) {
    return null
  }

  return Math.max(0, Math.round((quote.decidedAt.getTime() - quote.date.getTime()) / DAY_MS))
}
