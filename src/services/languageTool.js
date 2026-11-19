const ENDPOINT = 'https://api.languagetool.org/v2/check'
const MAX_TEXT_LENGTH = 20000
const TIMEOUT_MS = 15000
const MAX_REPLACEMENTS = 3

export const checkText = async (text) => {
  if (!text.trim()) {
    return []
  }

  if (text.length > MAX_TEXT_LENGTH) {
    throw new Error('O texto é demasiado longo para ser revisto.')
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ language: 'pt-PT', text }),
      signal: controller.signal
    })

    if (response.status === 429) {
      throw new Error('Demasiados pedidos. Aguarde um minuto e tente de novo.')
    }

    if (!response.ok) {
      throw new Error('O serviço de revisão não respondeu. Tente de novo mais tarde.')
    }

    const data = await response.json()

    return data.matches.map((match) => ({
      message: match.message,
      offset: match.offset,
      length: match.length,
      replacements: match.replacements.slice(0, MAX_REPLACEMENTS).map((item) => item.value)
    }))
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('O serviço de revisão demorou demasiado a responder.')
    }

    if (err instanceof TypeError) {
      throw new Error('Sem ligação ao serviço de revisão.')
    }

    throw err
  } finally {
    clearTimeout(timer)
  }
}
