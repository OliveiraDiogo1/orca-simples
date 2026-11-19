import { useRouter } from 'vue-router'
import { useConfirm } from './useConfirm'
import { useClientForm } from './useOverlays'
import { useStore } from './useStore'
import { useToast } from './useToast'

export const useClientActions = () => {
  const router = useRouter()
  const toast = useToast()
  const { confirm } = useConfirm()
  const store = useStore()
  const form = useClientForm()

  const edit = (id) => form.show(id)

  const newQuote = (id) => router.push(`/orcamento/novo?cliente=${id}`)

  const remove = async (client) => {
    const confirmed = await confirm({
      title: `Eliminar ${client.name}?`,
      message: 'Os orçamentos deste cliente mantêm-se e continuam a mostrar o nome.',
      confirmLabel: 'Eliminar',
      danger: true
    })

    if (!confirmed) {
      return false
    }

    try {
      const removed = await store.deleteClient(client.id)
      toast.success(`${client.name} eliminado.`, {
        label: 'Anular',
        run: () => store.restoreClient(removed).catch((err) => {
          console.error('Erro ao anular a eliminação do cliente:', err)
          toast.error('Não foi possível anular a eliminação.')
        })
      })
      return true
    } catch (err) {
      console.error('Erro ao eliminar cliente:', err)
      toast.error('Não foi possível eliminar o cliente.')
      return false
    }
  }

  return { edit, newQuote, remove }
}
