import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  bandStats,
  groupQuotesByClient,
  inRange,
  metricsOf,
  niceCeil,
  monthSeries,
  periodRange,
  statusBreakdown,
  sumTotals,
  todoStats,
  topClients
} from '../src/utils/analytics.js'
import { normalizeQuote } from '../src/utils/orcamento.js'

const NOW = new Date('2026-11-18T12:00:00').getTime()

const make = (overrides) => normalizeQuote({
  id: Math.random().toString(36).slice(2),
  total: 100,
  status: 'pending',
  issued_at: '2026-11-10',
  created_at: '2026-11-10T10:00:00Z',
  client_id: 'c1',
  client_name: 'Cliente 1',
  ...overrides
})

const sample = () => [
  make({ total: 400, status: 'approved', decided_at: '2026-11-12T12:00:00' }),
  make({ total: 1500, status: 'completed', decided_at: '2026-11-14T12:00:00', client_id: 'c2', client_name: 'Cliente 2' }),
  make({ total: 3000, status: 'rejected', decided_at: '2026-11-11T12:00:00' }),
  make({ total: 250, status: 'pending', issued_at: '2026-10-25' }),
  make({ total: 6000, status: 'pending', issued_at: '2026-09-01' })
]

test('periodRange calcula o período e o anterior com igual duração', () => {
  const range = periodRange('30', NOW)
  assert.equal(range.length, 30)
  assert.equal(range.from, NOW - 30 * 86400000)
  assert.equal(range.previousFrom, NOW - 60 * 86400000)
  assert.ok(periodRange('ytd', NOW).length >= 300)
})

test('inRange inclui o início e exclui o fim', () => {
  const item = make({ issued_at: '2026-11-10' })
  assert.equal(inRange(item, item.date.getTime(), item.date.getTime() + 1), true)
  assert.equal(inRange(item, item.date.getTime() + 1, item.date.getTime() + 2), false)
})

test('metricsOf soma valores e calcula taxa e tempo de decisão', () => {
  const metrics = metricsOf(sample())
  assert.equal(metrics.count, 5)
  assert.equal(metrics.value, 11150)
  assert.equal(metrics.wonCount, 2)
  assert.equal(metrics.wonValue, 1900)
  assert.equal(metrics.answered, 3)
  assert.equal(metrics.rate, 2 / 3)
  assert.equal(metrics.decision, (2 + 4 + 1) / 3)
})

test('metricsOf sem respostas devolve taxa e decisão nulas', () => {
  const metrics = metricsOf([make({})])
  assert.equal(metrics.rate, null)
  assert.equal(metrics.decision, null)
  assert.equal(metricsOf([]).value, 0)
})

test('monthSeries devolve 12 meses e agrega orçado e aprovado', () => {
  const months = monthSeries(sample(), NOW)
  assert.equal(months.length, 12)
  const november = months[11]
  assert.equal(november.date.getMonth(), 10)
  assert.equal(november.count, 3)
  assert.equal(november.quoted, 4900)
  assert.equal(november.won, 1900)
  assert.equal(months[10].count, 1)
})

test('bandStats calcula a taxa de aprovação por escalão', () => {
  const bands = bandStats(sample())
  assert.equal(bands.length, 4)
  assert.equal(bands[0].count, 2)
  assert.equal(bands[0].rate, 1)
  assert.equal(bands[2].rate, 0)
  assert.equal(bands[3].rate, null)
})

test('statusBreakdown e topClients', () => {
  const breakdown = statusBreakdown(sample())
  assert.equal(breakdown.find((row) => row.status === 'pending').count, 2)
  assert.equal(sumTotals(sample()), 11150)
  const top = topClients(sample(), 5)
  assert.equal(top[0].name, 'Cliente 2')
  assert.equal(top[0].value, 1500)
  assert.equal(top[1].count, 1)
})

test('todoStats separa a expirar, expirados e aprovados por concluir', () => {
  const stats = todoStats(sample(), new Map([['c1', new Date('2026-01-01')], ['c2', new Date('2026-11-01')]]), NOW)
  assert.equal(stats.pending.length, 2)
  assert.equal(stats.soon.length, 1)
  assert.equal(stats.expired.length, 1)
  assert.equal(stats.approved.length, 1)
  assert.equal(stats.inactiveClients, 1)
})

test('niceCeil arredonda para o próximo limite redondo do eixo', () => {
  assert.equal(niceCeil(1), 1)
  assert.equal(niceCeil(73000), 100000)
  assert.equal(niceCeil(41000), 50000)
  assert.equal(niceCeil(22000), 25000)
  assert.equal(niceCeil(0), 1)
})

test('groupQuotesByClient liga por identificador e, na falta dele, pelo nome', () => {
  const clients = [{ id: 'c1', name: 'Ação Lda.' }, { id: 'c2', name: 'Outro' }]
  const quotes = [
    make({ client_id: 'c2', client_name: 'Outro' }),
    make({ client_id: null, client_name: 'acao lda.' }),
    make({ client_id: null, client_name: 'Desconhecido' })
  ]
  const groups = groupQuotesByClient(quotes, clients)
  assert.equal(groups.get('c1').length, 1)
  assert.equal(groups.get('c2').length, 1)
  assert.equal(groups.size, 2)
})
