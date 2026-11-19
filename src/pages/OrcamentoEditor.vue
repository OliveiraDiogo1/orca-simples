<template>
  <div>
    <PageHeader
      :title="isEditing ? `Editar ${existingNumber}` : 'Novo orçamento'"
      subtitle="O documento à direita atualiza-se enquanto preenche."
      :crumbs="[{ label: 'Orçamentos', to: '/orcamentos' }, { label: isEditing ? existingNumber : 'Novo' }]"
    />

    <div v-if="loading" class="editor" aria-busy="true">
      <div class="skeleton" style="height: 620px"></div>
      <div class="skeleton" style="height: 620px"></div>
    </div>

    <template v-else>
      <div class="seg edit-tabs" role="group" aria-label="Vista do editor">
        <button type="button" :aria-pressed="tab === 'form'" @click="tab = 'form'">Preencher</button>
        <button type="button" :aria-pressed="tab === 'preview'" @click="tab = 'preview'">Pré-visualizar</button>
      </div>

      <form class="editor" :data-tab="tab" novalidate autocomplete="off" @submit.prevent="submit" @input="dirty = true">
        <div class="form-col">
          <div class="box">
            <div class="form-sec">
              <h2>
                Cliente
                <button type="button" class="btn sm quiet" @click="clearClient">Limpar</button>
              </h2>
              <div class="fgrid">
                <div class="full combo">
                  <label class="l" for="e-name">Nome <span class="req">*</span></label>
                  <input
                    id="e-name"
                    ref="nameRef"
                    v-model="form.name"
                    v-tidy:name
                    spellcheck="false"
                    class="field"
                    role="combobox"
                    aria-autocomplete="list"
                    :aria-expanded="comboOpen"
                    aria-controls="e-list"
                    aria-describedby="e-name-help"
                    :aria-invalid="Boolean(errors.name)"
                    :aria-activedescendant="comboIndex >= 0 ? `combo-${comboIndex}` : undefined"
                    placeholder="Escreva para procurar nos seus clientes"
                    @input="onNameInput"
                    @focus="comboOpen = true"
                    @blur="closeCombo"
                    @keydown="onComboKey"
                  />
                  <ul v-if="comboOpen && comboOptions.length" id="e-list" role="listbox">
                    <li v-if="!form.name.trim()" class="cmd-group" role="presentation">Usados recentemente</li>
                    <li
                      v-for="(client, index) in comboOptions"
                      :id="`combo-${index}`"
                      :key="client.id"
                      role="option"
                      :aria-selected="index === comboIndex"
                      @mousedown.prevent="pickClient(client)"
                    >
                      <span>{{ client.name }}</span>
                      <small>{{ client.locality }}</small>
                    </li>
                  </ul>
                  <p id="e-name-help" class="help">Escolha um cliente guardado ou escreva um nome novo. Os clientes novos ficam guardados automaticamente.</p>
                  <p v-if="errors.name" class="err">{{ errors.name }}</p>
                </div>
                <div>
                  <label class="l" for="e-email">Email</label>
                  <input id="e-email" v-model="form.email" class="field" type="email" />
                </div>
                <div>
                  <label class="l" for="e-phone">Telefone</label>
                  <input id="e-phone" v-model="form.phone" class="field" type="tel" />
                </div>
                <div class="full">
                  <label class="l" for="e-address">Morada</label>
                  <AddressInput id="e-address" v-model="form.address" @select="applyAddress" />
                </div>
                <div>
                  <label class="l" for="e-postal">Código postal</label>
                  <input id="e-postal" v-model="form.postal" class="field" placeholder="1234-567" />
                </div>
                <div>
                  <label class="l" for="e-city">Localidade</label>
                  <input id="e-city" v-model="form.city" v-tidy:name class="field" />
                </div>
              </div>
            </div>

            <div class="form-sec">
              <h2>Datas</h2>
              <div class="fgrid">
                <div>
                  <label class="l" for="e-date">Data de emissão</label>
                  <input id="e-date" v-model="form.issued_at" class="field" type="date" required />
                </div>
                <div>
                  <label class="l" for="e-validity">Validade</label>
                  <select id="e-validity" v-model.number="form.validity" class="field block">
                    <option v-for="days in VALIDITY_OPTIONS" :key="days" :value="days">{{ days }} dias</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="form-sec">
              <h2>
                Itens
                <span class="seg" role="group" aria-label="Forma de cálculo">
                  <button type="button" :aria-pressed="mode === 'unit'" @click="setMode('unit')">Quantidade × preço</button>
                  <button type="button" :aria-pressed="mode === 'total'" @click="setMode('total')">Valor global</button>
                </span>
              </h2>
              <table class="lines">
                <thead>
                  <tr>
                    <th scope="col">Descrição</th>
                    <template v-if="mode === 'unit'">
                      <th scope="col" class="col-qty">Qtd.</th>
                      <th scope="col" class="col-price">Preço unit. (€)</th>
                      <th scope="col" class="text-right">Total</th>
                    </template>
                    <th scope="col"><span class="sr-only">Remover</span></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(line, index) in lines" :key="line.key">
                    <td>
                      <label class="sr-only" :for="`ld-${line.key}`">Descrição da linha {{ index + 1 }}</label>
                      <input :id="`ld-${line.key}`" v-model="line.description" v-tidy:sentence lang="pt-PT" spellcheck="true" class="field" placeholder="Serviço ou material" />
                    </td>
                    <template v-if="mode === 'unit'">
                      <td>
                        <label class="sr-only" :for="`lq-${line.key}`">Quantidade</label>
                        <input :id="`lq-${line.key}`" v-model.number="line.quantity" class="field num" type="number" min="0" step="any" inputmode="decimal" />
                      </td>
                      <td>
                        <label class="sr-only" :for="`lp-${line.key}`">Preço unitário</label>
                        <input :id="`lp-${line.key}`" v-model.number="line.unit_price" class="field num" type="number" min="0" step="0.01" inputmode="decimal" @keydown.enter.prevent="addLine" />
                      </td>
                      <td class="sub num">{{ formatCurrency(calcItemSubtotal(line)) }}</td>
                    </template>
                    <td>
                      <button type="button" class="btn icon sm quiet" :aria-label="`Remover linha ${index + 1}`" :disabled="lines.length === 1" @click="removeLine(index)">
                        <AppIcon name="trash" />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div v-if="mode === 'total'" class="mt-3 total-box">
                <label class="l" for="e-total">Valor global (€) <span class="req">*</span></label>
                <input id="e-total" v-model.number="totalValue" class="field num" type="number" min="0" step="0.01" inputmode="decimal" />
              </div>

              <p v-if="errors.lines" class="err">{{ errors.lines }}</p>
              <div class="row mt-3">
                <button type="button" class="btn sm" @click="addLine">
                  <AppIcon name="plus" />
                  Adicionar linha
                </button>
                <button type="button" class="btn sm" @click="reviewOpen = true">
                  <AppIcon name="check" />
                  Rever texto
                </button>
                <span v-if="mode === 'unit'" class="help no-margin">Enter no preço cria uma linha nova.</span>
              </div>
            </div>

            <div class="form-sec">
              <h2>Notas</h2>
              <label class="sr-only" for="e-notes">Notas</label>
              <textarea id="e-notes" v-model="form.notes" v-tidy:sentence lang="pt-PT" spellcheck="true" class="field" rows="3" placeholder="Condições de pagamento, prazos, garantias"></textarea>
            </div>

            <div class="savebar">
              <div class="tot">
                <span>Total sem IVA</span>
                <strong class="num">{{ formatCurrency(total) }}</strong>
              </div>
              <router-link :to="isEditing ? `/orcamento/${route.params.id}` : '/orcamentos'" class="btn">Cancelar</router-link>
              <button type="submit" class="btn primary" :disabled="saving">
                {{ saving ? 'A guardar...' : isEditing ? 'Guardar alterações' : 'Criar orçamento' }}
              </button>
            </div>
          </div>
        </div>

        <div class="preview-col">
          <div class="paper-stage">
            <QuotePaper :doc="doc" :company="userProfile" />
          </div>
        </div>
      </form>
      <TextReviewDialog :open="reviewOpen" :fields="reviewFields" @close="reviewOpen = false" @apply="applyReview" />
    </template>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import AddressInput from '../components/AddressInput.vue'
import AppIcon from '../components/AppIcon.vue'
import PageHeader from '../components/PageHeader.vue'
import QuotePaper from '../components/QuotePaper.vue'
import TextReviewDialog from '../components/TextReviewDialog.vue'
import { useConfirm } from '../composables/useConfirm'
import { useStore } from '../composables/useStore'
import { useToast } from '../composables/useToast'
import { useUser } from '../composables/useUser'
import { formatCurrency, roundMoney, toDateInput } from '../utils/format'
import { DEFAULT_VALIDITY_DAYS, VALIDITY_OPTIONS, calcItemSubtotal, calcItemsTotal, createEmptyItem, formatNumber, isTotalMode } from '../utils/orcamento'
import { normalizeText } from '../utils/text'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { confirm } = useConfirm()
const store = useStore()
const { userProfile, loadUserProfile } = useUser()

const isEditing = computed(() => Boolean(route.params.id))

const loading = ref(true)
const saving = ref(false)
const dirty = ref(false)
const reviewOpen = ref(false)
const tab = ref('form')
const mode = ref('unit')
const totalValue = ref('')
const clientId = ref(null)
const existing = ref(null)
const nameRef = ref(null)
const comboOpen = ref(false)
const comboIndex = ref(-1)
const errors = reactive({ name: '', lines: '' })

let keySeed = 0
const newLine = (item = createEmptyItem()) => ({ key: ++keySeed, description: item.description || '', quantity: item.quantity ?? 1, unit_price: item.unit_price ?? 0 })

const lines = ref([newLine()])
const form = reactive({ name: '', email: '', phone: '', address: '', postal: '', city: '', issued_at: toDateInput(), validity: DEFAULT_VALIDITY_DAYS, notes: '' })

const existingNumber = computed(() => (existing.value ? formatNumber(existing.value) : ''))

const total = computed(() => {
  return mode.value === 'total' ? roundMoney(Number(totalValue.value) || 0) : calcItemsTotal(lines.value)
})

const doc = computed(() => ({
  number: existing.value ? formatNumber(existing.value) : 'Novo',
  date: new Date(`${form.issued_at || toDateInput()}T12:00:00`),
  validity: Number(form.validity) || DEFAULT_VALIDITY_DAYS,
  client: {
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    postal: form.postal.trim(),
    city: form.city.trim(),
    nif: store.clientById(clientId.value)?.nif
  },
  items: lines.value,
  globalMode: mode.value === 'total',
  total: total.value,
  notes: form.notes.trim()
}))

const fillClient = (client) => {
  clientId.value = client?.id || null
  form.name = client?.name || ''
  form.email = client?.email || ''
  form.phone = client?.phone || ''
  form.address = client?.address || ''
  form.postal = client?.postal_code || ''
  form.city = client?.locality || ''
  errors.name = ''
}

const clearClient = () => {
  fillClient(null)
  dirty.value = true
  nameRef.value?.focus()
}

const comboOptions = computed(() => {
  const term = normalizeText(form.name.trim())
  const all = store.clients.value

  if (!term) {
    const last = store.lastQuoteByClient.value
    return [...all].sort((a, b) => (last.get(b.id) || 0) - (last.get(a.id) || 0)).slice(0, 6)
  }

  return all.filter((client) => [client.name, client.nif, client.email].some((value) => normalizeText(value).includes(term))).slice(0, 6)
})

const reviewFields = computed(() => {
  const fields = lines.value
    .map((line, index) => ({ id: line.key, label: `Linha ${index + 1}`, text: line.description || '' }))
    .filter((field) => field.text.trim())

  if (form.notes.trim()) {
    fields.push({ id: 'notes', label: 'Notas', text: form.notes })
  }

  return fields
})

const applyReview = (id, text) => {
  if (id === 'notes') {
    form.notes = text
  } else {
    const line = lines.value.find((item) => item.key === id)

    if (line) {
      line.description = text
    }
  }

  dirty.value = true
}

const onNameInput = () => {
  if (normalizeText(store.clientById(clientId.value)?.name) !== normalizeText(form.name)) {
    clientId.value = null
  }
  comboIndex.value = -1
  comboOpen.value = true
  errors.name = ''
}

const closeCombo = () => setTimeout(() => { comboOpen.value = false; comboIndex.value = -1 }, 120)

const pickClient = (client) => {
  fillClient(client)
  comboOpen.value = false
  dirty.value = true
  nextTick(() => document.querySelector('#e-email')?.focus())
}

const onComboKey = (event) => {
  const size = comboOptions.value.length

  if (!comboOpen.value || size === 0) {
    return
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault()
    comboIndex.value = (comboIndex.value + 1) % size
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    comboIndex.value = (comboIndex.value - 1 + size) % size
  } else if (event.key === 'Enter' && comboIndex.value >= 0) {
    event.preventDefault()
    pickClient(comboOptions.value[comboIndex.value])
  } else if (event.key === 'Escape') {
    comboOpen.value = false
  }
}

const applyAddress = (suggestion) => {
  if (suggestion.postal) { form.postal = suggestion.postal }
  if (suggestion.locality) { form.city = suggestion.locality }
}

const setMode = (value) => {
  mode.value = value
  dirty.value = true
}

const addLine = async () => {
  const line = newLine()
  lines.value.push(line)
  dirty.value = true
  await nextTick()
  document.getElementById(`ld-${line.key}`)?.focus()
}

const removeLine = (index) => {
  if (lines.value.length > 1) {
    lines.value.splice(index, 1)
    dirty.value = true
  }
}

const validate = () => {
  errors.name = form.name.trim() ? '' : 'Indique o cliente.'
  const filled = lines.value.filter((line) => line.description.trim())

  if (filled.length === 0) {
    errors.lines = 'Adicione pelo menos uma linha com descrição.'
  } else if (total.value <= 0) {
    errors.lines = 'O total tem de ser superior a zero.'
  } else {
    errors.lines = ''
  }

  return { ok: !errors.name && !errors.lines, filled }
}

const ensureClient = async () => {
  if (clientId.value) {
    return clientId.value
  }

  const name = normalizeText(form.name.trim())
  const match = store.clients.value.find((client) => normalizeText(client.name) === name)

  if (match) {
    return match.id
  }

  const client = await store.saveClient({
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    postal_code: form.postal.trim(),
    locality: form.city.trim(),
    is_company: false
  })
  toast.success(`Cliente ${client.name} guardado.`)
  return client.id
}

const submit = async () => {
  const { ok, filled } = validate()

  if (!ok) {
    tab.value = 'form'
    await nextTick()
    const target = errors.name ? nameRef.value : document.getElementById(`ld-${lines.value[0].key}`)
    target?.focus()
    return
  }

  saving.value = true

  try {
    const linkedId = await ensureClient()
    const isTotal = mode.value === 'total'
    const saved = await store.saveQuote({
      client_id: linkedId,
      client_name: form.name.trim(),
      client_email: form.email.trim(),
      client_phone: form.phone.trim(),
      client_address: form.address.trim(),
      client_postal_code: form.postal.trim(),
      client_locality: form.city.trim(),
      items: filled.map((line) => ({
        description: line.description.trim(),
        quantity: isTotal ? 1 : Number(line.quantity) || 0,
        unit_price: isTotal ? 0 : Number(line.unit_price) || 0
      })),
      notes: form.notes.trim(),
      total: total.value,
      issued_at: form.issued_at,
      validity_days: Number(form.validity)
    }, route.params.id || null)

    dirty.value = false
    toast.success(isEditing.value ? `${formatNumber(saved)} guardado.` : `${formatNumber(saved)} criado.`)
    router.push(`/orcamento/${saved.id}`)
  } catch (err) {
    console.error('Erro ao guardar orçamento:', err)
    toast.error('Não foi possível guardar o orçamento. Tente novamente.')
  } finally {
    saving.value = false
  }
}

const loadExisting = async () => {
  const row = await store.fetchQuote(route.params.id)

  if (!row) {
    toast.error('Orçamento não encontrado.')
    router.replace('/orcamentos')
    return false
  }

  existing.value = row
  clientId.value = row.client_id || null
  form.name = row.client_name || ''
  form.email = row.client_email || ''
  form.phone = row.client_phone || ''
  form.address = row.client_address || ''
  form.postal = row.client_postal_code || ''
  form.city = row.client_locality || ''
  form.notes = row.notes || ''
  form.issued_at = String(row.issued_at || row.created_at).slice(0, 10)
  form.validity = Number(row.validity_days) || DEFAULT_VALIDITY_DAYS
  lines.value = (Array.isArray(row.items) && row.items.length ? row.items : [createEmptyItem()]).map((item) => newLine(item))

  if (isTotalMode(row.items, row.total)) {
    mode.value = 'total'
    totalValue.value = Number(row.total)
  }

  return true
}

onMounted(async () => {
  try {
    await Promise.all([store.load(), loadUserProfile()])

    if (isEditing.value) {
      if (!(await loadExisting())) {
        return
      }
    } else if (route.query.cliente) {
      fillClient(store.clientById(String(route.query.cliente)))
    }
  } catch (err) {
    console.error('Erro ao preparar o editor:', err)
    toast.error('Não foi possível carregar o orçamento.')
    router.replace('/orcamentos')
    return
  } finally {
    loading.value = false
  }

  await nextTick()

  if (!isEditing.value && !form.name) {
    nameRef.value?.focus()
  }
})

onBeforeRouteLeave(async () => {
  if (!dirty.value || saving.value) {
    return true
  }

  return confirm({
    title: 'Sair sem guardar?',
    message: 'As alterações a este orçamento ainda não foram guardadas.',
    confirmLabel: 'Sair sem guardar',
    cancelLabel: 'Continuar a editar',
    danger: true
  })
})
</script>
