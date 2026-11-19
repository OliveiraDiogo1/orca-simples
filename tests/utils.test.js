import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatProperName, formatSentences } from '../src/utils/text.js'
import { buildQuoteEmail } from '../src/utils/email.js'
import { formatCurrencyPlain, formatDate, formatPercent, formatPlural, roundMoney } from '../src/utils/format.js'
import {
  calcGross,
  calcItemSubtotal,
  calcItemsTotal,
  calcVat,
  decisionDays,
  formatNumber,
  getStatusLabel,
  isTotalMode,
  normalizeClient,
  normalizeQuote,
  sanitizeFileName,
  shortId,
  validityState
} from '../src/utils/orcamento.js'
import { getSafeRedirect, isValidEmail, isValidNif, validatePassword } from '../src/utils/validation.js'
import { initialsOf, normalizeText } from '../src/utils/text.js'

const NOW = new Date('2026-11-18T12:00:00').getTime()

const quote = (overrides = {}) => normalizeQuote({
  id: 'abcdef123456',
  number: 7,
  total: '100',
  status: 'pending',
  issued_at: '2026-11-08',
  created_at: '2026-11-08T09:00:00Z',
  validity_days: 30,
  ...overrides
})

test('roundMoney evita ruído de vírgula flutuante', () => {
  assert.equal(roundMoney(0.1 + 0.2), 0.3)
  assert.equal(roundMoney(1.005), 1.01)
})

test('formatação em português', () => {
  assert.equal(formatCurrencyPlain(1234.5), '1234,50 €')
  assert.equal(formatCurrencyPlain('abc'), '0,00 €')
  assert.equal(formatDate(''), '')
  assert.equal(formatDate('2025-03-07T12:00:00Z'), '07/03/2025')
  assert.equal(formatPercent(0.694), '69%')
  assert.equal(formatPlural(1, 'orçamento', 'orçamentos'), '1 orçamento')
  assert.equal(formatPlural(3, 'orçamento', 'orçamentos'), '3 orçamentos')
})

test('totais por quantidade e preço', () => {
  const items = [
    { description: 'A', quantity: 3, unit_price: 0.1 },
    { description: 'B', quantity: 2, unit_price: 12.5 }
  ]
  assert.equal(calcItemSubtotal(items[0]), 0.3)
  assert.equal(calcItemsTotal(items), 25.3)
  assert.equal(calcItemsTotal([]), 0)
  assert.equal(calcItemSubtotal(undefined), 0)
})

test('IVA a 23% sobre o total sem IVA', () => {
  assert.equal(calcVat(100), 23)
  assert.equal(calcGross(100), 123)
  assert.equal(calcVat(0.5), 0.12)
})

test('isTotalMode deteta orçamentos de valor global', () => {
  const totalOnly = [{ description: 'Obra', quantity: 1, unit_price: 0 }]
  const detailed = [{ description: 'Obra', quantity: 2, unit_price: 50 }]
  assert.equal(isTotalMode(totalOnly, 900), true)
  assert.equal(isTotalMode(detailed, 100), false)
  assert.equal(isTotalMode(totalOnly, 0), false)
  assert.equal(isTotalMode(null, 10), true)
})

test('estado, identificadores e nomes de ficheiro', () => {
  assert.equal(getStatusLabel('pending'), 'Pendente')
  assert.equal(getStatusLabel('outro'), 'outro')
  assert.equal(shortId('abcdef123456'), 'ABCDEF12')
  assert.equal(shortId(null), '---')
  assert.equal(sanitizeFileName('João & Filhos, Lda.'), 'Jo_o___Filhos__Lda_')
})

test('formatNumber usa o número sequencial e recua para o identificador', () => {
  assert.equal(formatNumber({ number: 7, id: 'abcdef123456' }), 'ORC-0007')
  assert.equal(formatNumber({ number: 1234, id: 'x' }), 'ORC-1234')
  assert.equal(formatNumber({ id: 'abcdef123456' }), 'ABCDEF12')
})

test('normalizeQuote e normalizeClient aplicam valores por omissão', () => {
  const normalized = normalizeQuote({ id: 'x', total: '12.5', created_at: '2026-01-05T23:30:00Z' })
  assert.equal(normalized.total, 12.5)
  assert.equal(normalized.validity, 30)
  assert.equal(normalized.decidedAt, null)
  assert.equal(normalized.date.getFullYear(), 2026)
  assert.equal(normalizeClient({ id: 'c', is_company: true }).company, true)
  assert.equal(normalizeClient({ id: 'c' }).company, false)
})

test('validityState distingue pendentes a expirar, expirados e respondidos', () => {
  assert.deepEqual(validityState(quote({ issued_at: '2026-11-17' }), NOW), { kind: 'ok', days: 29 })
  assert.deepEqual(validityState(quote({ issued_at: '2026-10-25' }), NOW), { kind: 'soon', days: 6 })
  assert.deepEqual(validityState(quote({ issued_at: '2026-10-01' }), NOW), { kind: 'expired', days: 18 })
  assert.deepEqual(validityState(quote({ status: 'approved', issued_at: '2026-10-01' }), NOW), { kind: 'done', days: null })
})

test('decisionDays mede os dias entre emissão e decisão', () => {
  const decided = quote({ status: 'approved', decided_at: '2026-11-13T12:00:00' })
  assert.equal(decisionDays(decided), 5)
  assert.equal(decisionDays(quote()), null)
})

test('validação de palavras-passe, NIF, email e redirecionamentos', () => {
  assert.match(validatePassword('abcdef', 'abcdeg'), /não coincidem/)
  assert.match(validatePassword('abc', 'abc'), /mínimo 6/)
  assert.equal(validatePassword('abcdef', 'abcdef'), '')
  assert.equal(isValidNif(''), true)
  assert.equal(isValidNif('123456789'), true)
  assert.equal(isValidNif('123 456 789'), true)
  assert.equal(isValidNif('123456788'), false)
  assert.equal(isValidNif('12345'), false)
  assert.equal(isValidEmail(''), true)
  assert.equal(isValidEmail('a@b.pt'), true)
  assert.equal(isValidEmail('a@b'), false)
  assert.equal(getSafeRedirect('/orcamentos'), '/orcamentos')
  assert.equal(getSafeRedirect('//evil.com'), '/dashboard')
  assert.equal(getSafeRedirect('https://evil.com'), '/dashboard')
  assert.equal(getSafeRedirect('/\\evil.com'), '/dashboard')
  assert.equal(getSafeRedirect(undefined), '/dashboard')
})

test('texto: normalização e iniciais', () => {
  assert.equal(normalizeText('Ação Ótima'), 'acao otima')
  assert.equal(initialsOf('Maria dos Santos'), 'MD')
  assert.equal(initialsOf(''), '?')
})

test('formatProperName põe maiúsculas nos nomes sem estragar os já escritos', () => {
  assert.equal(formatProperName('joão  silva'), 'João Silva')
  assert.equal(formatProperName('maria da conceição'), 'Maria da Conceição')
  assert.equal(formatProperName('silva construções, lda.'), 'Silva Construções, Lda.')
  assert.equal(formatProperName('ana maria-luísa'), 'Ana Maria-Luísa')
  assert.equal(formatProperName('McDonald de souza'), 'McDonald de Souza')
})

test('formatSentences põe maiúscula no início das frases', () => {
  assert.equal(formatSentences('pintura da sala. aplicação de tinta'), 'Pintura da sala. Aplicação de tinta')
  assert.equal(formatSentences('pagamento a 30 dias\nentrega em 5 dias'), 'Pagamento a 30 dias\nEntrega em 5 dias')
  assert.equal(formatSentences('iPhone novo'), 'iPhone novo')
})

test('buildQuoteEmail monta o assunto e o texto, sem linhas vazias do perfil', () => {
  const quote = { number: 7, client_name: 'João Silva', client_email: 'joao@exemplo.pt', client_address: 'Rua das Flores, 12' }
  const profile = { full_name: 'Manuel Silva', company_name: 'Silva Construções', phone: '', email: 'manuel@exemplo.pt' }
  const email = buildQuoteEmail({ quote, profile })

  assert.equal(email.to, 'joao@exemplo.pt')
  assert.equal(email.subject, 'Envio de Orçamento ORC-0007 - Rua das Flores, 12')
  assert.ok(email.body.startsWith('Caro(a) João Silva,'))
  assert.ok(email.body.endsWith('Manuel Silva\nSilva Construções\nmanuel@exemplo.pt'))
  assert.equal(buildQuoteEmail({ quote: { ...quote, client_address: '  ' }, profile }).subject, 'Envio de Orçamento ORC-0007')
})
