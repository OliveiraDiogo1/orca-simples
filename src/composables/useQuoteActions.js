import { useRouter } from 'vue-router'
import { useConfirm } from './useConfirm'
import { useStore } from './useStore'
import { useToast } from './useToast'
import { useUser } from './useUser'
import { downloadTextFile, toCsv } from '../utils/download'
import { formatDate, formatPlural, toDateInput } from '../utils/format'
import { STATUS_LABELS, formatNumber, normalizeQuote } from '../utils/orcamento'

export const useQuoteActions = () => {
  const router = useRouter()
  const toast = useToast()
  const { confirm } = useConfirm()
  const store = useStore()
  const { userProfile, loadUserProfile } = useUser()

  const fail = (message, err) => {
    console.error(message, err)
    toast.error(message)
  }

  const undoable = (message, undo, failMessage) => {
    toast.success(message, {
      label: 'Anular',
      run: () => undo().catch((err) => fail(failMessage, err))
    })
  }

  const changeStatus = async (ids, status) => {
    try {
      const previous = await store.setStatus(ids, status)
      const label = STATUS_LABELS[status].toLowerCase()
      const message = ids.length === 1
        ? `${formatNumber(store.quotes.value.find((quote) => quote.id === ids[0]))} marcado como ${label}.`
        : `${formatPlural(ids.length, 'orçamento marcado', 'orçamentos marcados')} como ${label}.`
      undoable(message, () => store.restoreStatuses(previous), 'Não foi possível anular a alteração.')
      return true
    } catch (err) {
      fail('Não foi possível alterar o estado.', err)
      return false
    }
  }

  const remove = async (ids) => {
    const single = ids.length === 1 ? store.quotes.value.find((quote) => quote.id === ids[0]) : null
    const confirmed = await confirm({
      title: single ? `Eliminar ${formatNumber(single)}?` : `Eliminar ${ids.length} orçamentos?`,
      message: 'Pode anular durante alguns segundos depois de eliminar.',
      confirmLabel: 'Eliminar',
      danger: true
    })

    if (!confirmed) {
      return false
    }

    try {
      const rows = await store.deleteQuotes(ids)
      undoable(
        single ? `${formatNumber(single)} eliminado.` : `${formatPlural(rows.length, 'orçamento eliminado', 'orçamentos eliminados')}.`,
        () => store.restoreQuotes(rows),
        'Não foi possível anular a eliminação.'
      )
      return true
    } catch (err) {
      fail('Não foi possível eliminar.', err)
      return false
    }
  }

  const duplicate = async (id) => {
    try {
      const source = await store.fetchQuote(id)
      const { id: _id, number, decided_at, created_at, updated_at, user_id, status, issued_at, ...copy } = source
      const saved = await store.saveQuote({ ...copy, issued_at: toDateInput() })
      toast.success(`${formatNumber(saved)} criado a partir de ${formatNumber(source)}.`)
      router.push(`/orcamento/editar/${saved.id}`)
    } catch (err) {
      fail('Não foi possível duplicar o orçamento.', err)
    }
  }

  const downloadPdf = async (id) => {
    try {
      const [row] = await Promise.all([store.fetchQuote(id), loadUserProfile()])

      if (!row) {
        toast.error('Orçamento não encontrado.')
        return
      }

      const quote = normalizeQuote(row)
      const client = store.clientById(quote.client_id)
      const { generateOrcamentoPdf } = await import('../services/orcamentoPdf')
      await generateOrcamentoPdf({ orcamento: quote, profile: userProfile.value, client })
    } catch (err) {
      fail('Não foi possível gerar o PDF.', err)
    }
  }

  const exportCsv = (rows) => {
    const header = ['Número', 'Cliente', 'Emitido', 'Estado', 'Valor sem IVA']
    const lines = rows.map((quote) => [
      formatNumber(quote),
      quote.client_name,
      formatDate(quote.date),
      STATUS_LABELS[quote.status],
      quote.total.toFixed(2).replace('.', ',')
    ])
    downloadTextFile('orcamentos.csv', toCsv(header, lines))
    toast.success(`${formatPlural(rows.length, 'orçamento exportado', 'orçamentos exportados')}.`)
  }

  return { changeStatus, remove, duplicate, downloadPdf, exportCsv }
}
