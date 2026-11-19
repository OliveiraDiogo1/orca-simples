import { roundMoney } from './format.js'
import { normalizeText } from './text.js'
import { STATUS_ORDER, decisionDays, isWon, validityState } from './orcamento.js'

const DAY_MS = 86400000

export const PERIODS = [
  { key: '30', label: '30 dias', text: 'Últimos 30 dias' },
  { key: '90', label: '90 dias', text: 'Últimos 90 dias' },
  { key: '365', label: '12 meses', text: 'Últimos 12 meses' },
  { key: 'ytd', label: 'Este ano', text: 'Desde 1 de janeiro' }
]

export const BANDS = [
  { min: 0, max: 500, label: 'Até 500 €', key: '0-500' },
  { min: 500, max: 2000, label: '500 a 2000 €', key: '500-2000' },
  { min: 2000, max: 5000, label: '2000 a 5000 €', key: '2000-5000' },
  { min: 5000, max: Infinity, label: 'Mais de 5000 €', key: '5000-' }
]

export const sumTotals = (list) => {
  return roundMoney(list.reduce((total, quote) => total + quote.total, 0))
}

export const periodRange = (key, now = Date.now()) => {
  const today = new Date(now)
  const length = key === 'ytd'
    ? Math.max(7, Math.ceil((now - new Date(today.getFullYear(), 0, 1).getTime()) / DAY_MS))
    : Number(key)

  return { length, from: now - length * DAY_MS, previousFrom: now - 2 * length * DAY_MS }
}

export const inRange = (quote, from, to) => {
  const time = quote.date.getTime()
  return time >= from && time < to
}

export const metricsOf = (list) => {
  const won = list.filter(isWon)
  const answered = list.filter((quote) => quote.status !== 'pending')
  const decisions = answered.map(decisionDays).filter((days) => days !== null)

  return {
    count: list.length,
    value: sumTotals(list),
    wonCount: won.length,
    wonValue: sumTotals(won),
    answered: answered.length,
    rate: answered.length ? won.length / answered.length : null,
    decision: decisions.length ? decisions.reduce((sum, days) => sum + days, 0) / decisions.length : null
  }
}

export const monthSeries = (quotes, now = Date.now()) => {
  const today = new Date(now)
  const months = []

  for (let offset = 11; offset >= 0; offset -= 1) {
    months.push({
      date: new Date(today.getFullYear(), today.getMonth() - offset, 1),
      quoted: 0,
      won: 0,
      count: 0,
      wonCount: 0
    })
  }

  quotes.forEach((quote) => {
    const month = months.find((item) => {
      return item.date.getFullYear() === quote.date.getFullYear() && item.date.getMonth() === quote.date.getMonth()
    })

    if (month) {
      month.quoted += quote.total
      month.count += 1

      if (isWon(quote)) {
        month.won += quote.total
        month.wonCount += 1
      }
    }
  })

  return months
}

export const bandStats = (list) => {
  return BANDS.map((band) => {
    const own = list.filter((quote) => quote.total >= band.min && quote.total < band.max)
    const answered = own.filter((quote) => quote.status !== 'pending')

    return {
      ...band,
      count: own.length,
      rate: answered.length ? own.filter(isWon).length / answered.length : null
    }
  })
}

export const statusBreakdown = (list) => {
  return STATUS_ORDER.map((status) => {
    const own = list.filter((quote) => quote.status === status)
    return { status, count: own.length, value: sumTotals(own), share: list.length ? own.length / list.length : 0 }
  })
}

export const topClients = (list, limit = 5) => {
  const totals = new Map()

  list.filter(isWon).forEach((quote) => {
    const key = quote.client_id || `nome:${quote.client_name}`
    const entry = totals.get(key) || { key, clientId: quote.client_id, name: quote.client_name, value: 0, count: 0 }
    entry.value += quote.total
    entry.count += 1
    totals.set(key, entry)
  })

  return [...totals.values()].sort((a, b) => b.value - a.value).slice(0, limit)
}

export const todoStats = (quotes, lastQuoteByClient, now = Date.now()) => {
  const pending = quotes.filter((quote) => quote.status === 'pending')
  const soon = pending.filter((quote) => validityState(quote, now).kind === 'soon')
  const expired = pending.filter((quote) => validityState(quote, now).kind === 'expired')
  const approved = quotes.filter((quote) => quote.status === 'approved')
  const inactiveClients = [...lastQuoteByClient.values()].filter((last) => Math.floor((now - last.getTime()) / DAY_MS) > 180)

  return {
    pending,
    soon,
    expired,
    approved,
    inactiveClients: inactiveClients.length
  }
}

export const niceCeil = (value) => {
  const power = Math.pow(10, Math.floor(Math.log10(Math.max(value, 1))))
  const step = [1, 2, 2.5, 5, 10].find((candidate) => candidate * power >= value)
  return step * power
}

// Associa cada orçamento ao cliente guardado, também quando só o nome coincide.
export const groupQuotesByClient = (quotes, clients) => {
  const idByName = new Map(clients.map((client) => [normalizeText(client.name), client.id]))
  const groups = new Map()

  quotes.forEach((quote) => {
    const id = quote.client_id || idByName.get(normalizeText(quote.client_name))

    if (id) {
      const list = groups.get(id)
      list ? list.push(quote) : groups.set(id, [quote])
    }
  })

  return groups
}
