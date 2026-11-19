<template>
  <div>
    <PageHeader
      :title="quote ? formatNumber(quote) : 'Orçamento'"
      :subtitle="quote ? `${quote.client_name}, emitido a ${formatDate(quote.date, 'long')}` : ''"
      :crumbs="[{ label: 'Orçamentos', to: '/orcamentos' }, { label: quote ? formatNumber(quote) : '...' }]"
    >
      <template v-if="quote" #actions>
        <button type="button" class="btn" @click="actions.duplicate(quote.id)">
          <AppIcon name="copy" />
          <span class="lbl">Duplicar</span>
        </button>
        <router-link :to="`/orcamento/editar/${quote.id}`" class="btn">
          <AppIcon name="pencil" />
          <span class="lbl">Editar</span>
        </router-link>
        <button type="button" class="btn" :disabled="generating" @click="sendEmail">
          <AppIcon name="mail" />
          <span class="lbl">Enviar por email</span>
        </button>
        <button type="button" class="btn primary" :disabled="generating" @click="downloadPdf">
          <AppIcon name="download" />
          <span class="lbl">{{ generating ? 'A gerar PDF...' : 'Descarregar PDF' }}</span>
        </button>
        <RowMenu :items="menu" />
      </template>
    </PageHeader>

    <div v-if="loading" class="detail" aria-busy="true">
      <div class="skeleton" style="height: 640px"></div>
      <div class="skeleton" style="height: 320px"></div>
    </div>

    <div v-else-if="quote" class="detail">
      <div class="paper-stage">
        <QuotePaper :doc="doc" :company="userProfile" />
      </div>

      <div class="side">
        <section class="box" aria-labelledby="h-summary">
          <div class="box-head">
            <h2 id="h-summary">Resumo</h2>
            <StatusMark :status="quote.status" />
          </div>
          <div class="box-body">
            <dl class="dl">
              <dt>Cliente</dt>
              <dd>
                <router-link v-if="linkedClient" :to="`/clientes/${linkedClient.id}`" class="inline-link">{{ quote.client_name }}</router-link>
                <template v-else>{{ quote.client_name }}</template>
              </dd>
              <dt>Total sem IVA</dt>
              <dd class="num strong">{{ formatCurrency(quote.total) }}</dd>
              <dt>Com IVA</dt>
              <dd class="num">{{ formatCurrency(calcGross(quote.total)) }}</dd>
              <dt>Válido até</dt>
              <dd class="num">
                {{ formatDate(validUntil(quote)) }}
                <div class="validity" :style="{ '--mk': validityColor }"><i :style="{ width: `${progress * 100}%` }"></i></div>
                <small :class="validityTone">{{ validityText }}</small>
              </dd>
            </dl>
          </div>
        </section>

        <section class="box" aria-labelledby="h-status">
          <div class="box-head"><h2 id="h-status">Mudar estado</h2></div>
          <div class="box-body status-btns">
            <button
              v-for="status in STATUS_ORDER"
              :key="status"
              type="button"
              class="btn"
              :disabled="quote.status === status || changing"
              :aria-pressed="quote.status === status"
              @click="setStatus(status)"
            >
              <StatusMark :status="status" />
            </button>
          </div>
        </section>

        <section class="box" aria-labelledby="h-history">
          <div class="box-head"><h2 id="h-history">Histórico</h2></div>
          <div class="box-body">
            <ol class="timeline">
              <li class="done">
                <div>Orçamento criado<small>{{ formatDate(quote.date, 'long') }}</small></div>
              </li>
              <li v-if="quote.status === 'pending'">
                <div>A aguardar resposta do cliente</div>
              </li>
              <li v-else class="done">
                <div>
                  Marcado como {{ getStatusLabel(quote.status).toLowerCase() }}
                  <small v-if="quote.decidedAt">{{ formatDate(quote.decidedAt, 'long') }}<template v-if="days !== null">, {{ formatPlural(days, 'dia', 'dias') }} depois</template></small>
                </div>
              </li>
              <li :class="{ done: validity.kind === 'expired' || validity.kind === 'done' }">
                <div>{{ validity.kind === 'expired' ? 'Validade terminou' : 'Fim da validade' }}<small>{{ formatDate(validUntil(quote), 'long') }}</small></div>
              </li>
            </ol>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import PageHeader from '../components/PageHeader.vue'
import QuotePaper from '../components/QuotePaper.vue'
import RowMenu from '../components/RowMenu.vue'
import StatusMark from '../components/StatusMark.vue'
import { useQuoteActions } from '../composables/useQuoteActions'
import { useStore } from '../composables/useStore'
import { useToast } from '../composables/useToast'
import { useUser } from '../composables/useUser'
import { buildQuoteEmail, openEmailCompose } from '../utils/email'
import { formatCurrency, formatDate, formatPlural } from '../utils/format'
import { STATUS_ORDER, calcGross, decisionDays, formatNumber, getStatusLabel, isTotalMode, normalizeQuote, validUntil, validityState, ageDays } from '../utils/orcamento'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const actions = useQuoteActions()
const store = useStore()
const { userProfile, loadUserProfile } = useUser()

const row = ref(null)
const loading = ref(true)
const generating = ref(false)
const changing = ref(false)

// O estado vem da lista partilhada, para refletir alterações e "Anular" feitos noutros sítios.
const quote = computed(() => {
  if (!row.value) {
    return null
  }

  const live = store.quotes.value.find((item) => item.id === row.value.id)
  return normalizeQuote({ ...row.value, status: live?.status ?? row.value.status, decided_at: live ? live.decided_at : row.value.decided_at })
})

const linkedClient = computed(() => (quote.value ? store.clientById(quote.value.client_id) : null))
const validity = computed(() => validityState(quote.value))
const days = computed(() => decisionDays(quote.value))

const doc = computed(() => ({
  number: formatNumber(quote.value),
  date: quote.value.date,
  validity: quote.value.validity,
  client: {
    name: quote.value.client_name,
    email: quote.value.client_email,
    phone: quote.value.client_phone,
    address: quote.value.client_address,
    postal: quote.value.client_postal_code,
    city: quote.value.client_locality,
    nif: linkedClient.value?.nif
  },
  items: quote.value.items || [],
  globalMode: isTotalMode(quote.value.items, quote.value.total),
  total: quote.value.total,
  notes: quote.value.notes
}))

const progress = computed(() => Math.min(1, Math.max(0, ageDays(quote.value) / quote.value.validity)))

const validityColor = computed(() => {
  if (validity.value.kind === 'expired') { return 'var(--danger-mark)' }
  if (validity.value.kind === 'soon') { return 'var(--warning-mark)' }
  return validity.value.kind === 'ok' ? 'var(--primary)' : 'var(--border-strong)'
})

const validityTone = computed(() => ({ expired: 't-bad', soon: 't-warn' }[validity.value.kind] || 'muted'))

const validityText = computed(() => {
  const state = validity.value

  if (state.kind === 'done') { return 'Já respondido' }
  if (state.kind === 'expired') { return `Expirou há ${formatPlural(state.days, 'dia', 'dias')}` }
  return `Faltam ${formatPlural(state.days, 'dia', 'dias')}`
})

const menu = computed(() => [
  { icon: 'trash', label: 'Eliminar', danger: true, run: async () => { if (await actions.remove([quote.value.id])) { router.push('/orcamentos') } } }
])

const load = async () => {
  loading.value = true

  try {
    await Promise.all([store.load(), loadUserProfile()])
    const data = await store.fetchQuote(route.params.id)

    if (!data) {
      toast.error('Orçamento não encontrado.')
      router.replace('/orcamentos')
      return
    }

    row.value = data
  } catch (err) {
    console.error('Erro ao carregar orçamento:', err)
    toast.error('Não foi possível carregar o orçamento.')
    router.replace('/orcamentos')
  } finally {
    loading.value = false
  }
}

const setStatus = async (status) => {
  changing.value = true
  await actions.changeStatus([quote.value.id], status)
  changing.value = false
}

const downloadPdf = async () => {
  generating.value = true
  await actions.downloadPdf(quote.value.id)
  generating.value = false
}

const sendEmail = async () => {
  openEmailCompose(buildQuoteEmail({ quote: quote.value, profile: userProfile.value }))
  await downloadPdf()
  toast.info('Anexe o PDF descarregado ao email antes de o enviar.')
}

watch(() => route.params.id, (id) => {
  if (id && route.name === 'VerOrcamento') {
    load()
  }
})

onMounted(load)
</script>
