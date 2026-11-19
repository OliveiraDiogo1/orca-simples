<template>
  <div>
    <div v-if="loaded && !client" class="box">
      <EmptyState title="Cliente não encontrado" description="Pode ter sido eliminado.">
        <router-link to="/clientes" class="btn">Voltar aos clientes</router-link>
      </EmptyState>
    </div>

    <template v-else>
      <PageHeader
        :title="client?.name || 'Cliente'"
        :subtitle="client ? `${client.company ? 'Empresa' : 'Particular'}${client.locality ? `, ${client.locality}` : ''}` : ''"
        :crumbs="[{ label: 'Clientes', to: '/clientes' }, { label: client?.name || '...' }]"
      >
        <template v-if="client" #actions>
          <button type="button" class="btn" @click="actions.edit(client.id)">
            <AppIcon name="pencil" />
            <span class="lbl">Editar</span>
          </button>
          <button type="button" class="btn primary" @click="actions.newQuote(client.id)">
            <AppIcon name="plus" />
            <span class="lbl">Novo orçamento</span>
          </button>
          <RowMenu :items="menu" />
        </template>
      </PageHeader>

      <div v-if="!client" class="detail" aria-busy="true">
        <div class="skeleton" style="height: 320px"></div>
        <div class="skeleton" style="height: 220px"></div>
      </div>

      <template v-else>
        <div class="box stats">
          <div><span>Orçamentos</span><strong class="num">{{ own.length }}</strong></div>
          <div><span>Aprovados</span><strong class="num">{{ metrics.wonCount }}</strong></div>
          <div><span>Valor aprovado</span><strong class="num">{{ formatCurrency(metrics.wonValue) }}</strong></div>
          <div><span>Taxa de aprovação</span><strong class="num">{{ metrics.rate === null ? '—' : formatPercent(metrics.rate) }}</strong></div>
        </div>

        <div class="detail">
          <section class="box" aria-labelledby="h-cq">
            <div class="box-head">
              <h2 id="h-cq">Orçamentos</h2>
              <span class="muted num">{{ formatCurrency(sumTotals(own)) }} no total</span>
            </div>
            <EmptyState v-if="own.length === 0" title="Sem orçamentos" description="Crie o primeiro orçamento para este cliente.">
              <button type="button" class="btn primary" @click="actions.newQuote(client.id)">Novo orçamento</button>
            </EmptyState>
            <div v-else class="table-scroll">
              <table class="t">
                <thead>
                  <tr>
                    <th scope="col">Nº</th>
                    <th scope="col" class="hide-sm">Emitido</th>
                    <th scope="col" class="hide-md">Validade</th>
                    <th scope="col">Estado</th>
                    <th scope="col" class="r">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="quote in own" :key="quote.id" class="clickable" @click="router.push(`/orcamento/${quote.id}`)">
                    <td class="id num">{{ formatNumber(quote) }}</td>
                    <td class="num hide-sm">{{ formatDate(quote.date) }}</td>
                    <td class="num hide-md"><ValidityText :quote="quote" /></td>
                    <td><StatusMark :status="quote.status" /></td>
                    <td class="r num strong">{{ formatCurrency(quote.total) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <div class="side">
            <section class="box" aria-labelledby="h-cd">
              <div class="box-head"><h2 id="h-cd">Dados</h2></div>
              <div class="box-body">
                <dl class="dl">
                  <dt>NIF</dt>
                  <dd class="num">{{ client.nif || '—' }}</dd>
                  <dt>Email</dt>
                  <dd>{{ client.email || '—' }}</dd>
                  <dt>Telefone</dt>
                  <dd class="num">{{ client.phone || '—' }}</dd>
                  <dt>Morada</dt>
                  <dd>
                    {{ client.address || '—' }}
                    <template v-if="postalLine"><br />{{ postalLine }}</template>
                  </dd>
                </dl>
              </div>
            </section>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import RowMenu from '../components/RowMenu.vue'
import StatusMark from '../components/StatusMark.vue'
import ValidityText from '../components/ValidityText.vue'
import { useClientActions } from '../composables/useClientActions'
import { useStore } from '../composables/useStore'
import { metricsOf, sumTotals } from '../utils/analytics'
import { formatCurrency, formatDate, formatPercent } from '../utils/format'
import { formatNumber } from '../utils/orcamento'

const route = useRoute()
const router = useRouter()
const actions = useClientActions()
const store = useStore()
const { loaded } = store

const client = computed(() => store.clientById(route.params.id))
const own = computed(() => (client.value ? store.quotesOfClient(client.value) : []))
const metrics = computed(() => metricsOf(own.value))
const postalLine = computed(() => [client.value?.postal_code, client.value?.locality].filter(Boolean).join(' '))

const menu = computed(() => [
  {
    icon: 'trash',
    label: 'Eliminar',
    danger: true,
    run: async () => { if (await actions.remove(client.value)) { router.push('/clientes') } }
  }
])

onMounted(() => store.load())
</script>
