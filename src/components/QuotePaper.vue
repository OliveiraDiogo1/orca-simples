<template>
  <article class="paper" aria-label="Documento do orçamento">
    <div class="p-head">
      <div class="p-co">
        <img v-if="company?.logo_url" :src="company.logo_url" alt="Logótipo da empresa" class="p-logo-img" />
        <span v-else class="p-logo">{{ initialsOf(companyName) }}</span>
        <div>
          <b>{{ companyName }}</b>
          <template v-if="company?.nif">NIF {{ company.nif }}<br /></template>
          <template v-if="company?.address">{{ company.address }}</template>
        </div>
      </div>
      <div class="p-title">
        <strong>Orçamento</strong>
        <span class="num">{{ doc.number }}</span>
      </div>
    </div>

    <div class="p-meta">
      <div><span>Data de emissão</span>{{ formatDate(doc.date) }}</div>
      <div><span>Válido até</span>{{ formatDate(validUntilDate) }}</div>
      <div><span>Validade</span>{{ doc.validity }} dias</div>
    </div>

    <div class="p-parties">
      <div>
        <span>De</span>
        <b>{{ company?.full_name || companyName }}</b>
        <template v-if="company?.email">{{ company.email }}<br /></template>
        <template v-if="company?.phone">{{ company.phone }}</template>
      </div>
      <div>
        <span>Para</span>
        <b>{{ client.name || 'Nome do cliente' }}</b>
        <template v-if="client.nif">NIF {{ client.nif }}<br /></template>
        <template v-if="client.email">{{ client.email }}<br /></template>
        <template v-if="client.phone">{{ client.phone }}<br /></template>
        <template v-if="client.address">{{ client.address }}<br /></template>
        <template v-if="postalLine">{{ postalLine }}</template>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Descrição</th>
          <template v-if="!doc.globalMode">
            <th class="r">Qtd.</th>
            <th class="r">Preço unit.</th>
            <th class="r">Total</th>
          </template>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in doc.items" :key="index">
          <td :colspan="doc.globalMode ? 4 : 1">{{ item.description || '—' }}</td>
          <template v-if="!doc.globalMode">
            <td class="r num">{{ formatQuantity(item.quantity) }}</td>
            <td class="r num">{{ formatCurrency(item.unit_price) }}</td>
            <td class="r num">{{ formatCurrency(calcItemSubtotal(item)) }}</td>
          </template>
        </tr>
      </tbody>
    </table>

    <div class="p-total">
      <dl>
        <dt>Subtotal</dt>
        <dd class="num">{{ formatCurrency(doc.total) }}</dd>
        <dt>IVA ({{ Math.round(VAT_RATE * 100) }}%)</dt>
        <dd class="num">{{ formatCurrency(vat) }}</dd>
        <dt class="big">Total</dt>
        <dd class="big num">{{ formatCurrency(gross) }}</dd>
      </dl>
    </div>

    <div v-if="doc.notes" class="p-notes">
      <span>Observações</span>
      {{ doc.notes }}
    </div>

    <div class="p-foot">Orçamento válido por {{ doc.validity }} dias a partir da data de emissão. Valores em euros.</div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { formatCurrency, formatDate } from '../utils/format'
import { VAT_RATE, calcGross, calcItemSubtotal, calcVat } from '../utils/orcamento'
import { initialsOf } from '../utils/text'

const props = defineProps({
  doc: { type: Object, required: true },
  company: { type: Object, default: null }
})

const DAY_MS = 86400000

const companyName = computed(() => props.company?.company_name || props.company?.full_name || 'A sua empresa')
const client = computed(() => props.doc.client || {})
const vat = computed(() => calcVat(props.doc.total))
const gross = computed(() => calcGross(props.doc.total))
const validUntilDate = computed(() => new Date(props.doc.date.getTime() + props.doc.validity * DAY_MS))
const postalLine = computed(() => [client.value.postal, client.value.city].filter(Boolean).join(' '))

const formatQuantity = (value) => String(value ?? '').replace('.', ',')
</script>
