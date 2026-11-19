import { formatNumber } from './orcamento.js'

const BODY_TEMPLATE = [
  'Caro(a) {cliente},',
  '',
  'Na sequência do nosso contacto, junto envio o orçamento {numero} para a sua apreciação.',
  '',
  'Ficamos disponíveis para esclarecer qualquer questão ou para ajustar a proposta às suas necessidades.',
  '',
  'Agradecemos a atenção dispensada e aguardamos o seu contacto.',
  '',
  'Com os melhores cumprimentos,',
  '',
  '{nome}',
  '{empresa}',
  '{telefone}',
  '{email}'
]

const OUTLOOK_COMPOSE_URL = 'https://outlook.live.com/mail/0/deeplink/compose'

const clean = (value) => String(value ?? '').trim()

const fillTemplate = (lines, values) => {
  return lines
    .map((line) => line.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? ''))
    .filter((line, index) => line !== '' || lines[index] === '')
    .join('\n')
}

export const buildQuoteEmail = ({ quote, profile }) => {
  const number = formatNumber(quote)
  const address = clean(quote.client_address)

  return {
    to: clean(quote.client_email),
    subject: address ? `Envio de Orçamento ${number} - ${address}` : `Envio de Orçamento ${number}`,
    body: fillTemplate(BODY_TEMPLATE, {
      cliente: clean(quote.client_name),
      numero: number,
      nome: clean(profile?.full_name),
      empresa: clean(profile?.company_name),
      telefone: clean(profile?.phone),
      email: clean(profile?.email)
    })
  }
}

const isMobileDevice = () => {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}

const toQueryString = (params) => {
  return Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
}

export const openEmailCompose = (email) => {
  const query = toQueryString({ subject: email.subject, body: email.body })

  if (isMobileDevice()) {
    window.location.href = `mailto:${encodeURIComponent(email.to)}?${query}`
    return
  }

  window.open(`${OUTLOOK_COMPOSE_URL}?${toQueryString({ to: email.to, subject: email.subject, body: email.body })}`, '_blank', 'noopener')
}
