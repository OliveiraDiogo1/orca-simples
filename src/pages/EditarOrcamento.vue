<template>
  <div class="min-h-screen bg-gray-50 dark:bg-slate-900">
    <!-- Navbar -->
    <Navbar
      :currentUser="currentUser"
      :displayName="displayName"
      activePage="orcamentos"
      @logout="handleLogout"
      @settings="handleSettings"
    />

    <!-- Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      <router-link to="/orcamentos" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-4 sm:mb-6 inline-block text-sm sm:text-base">
        ← Voltar aos Orçamentos
      </router-link>

      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6 sm:mb-8">Editar Orçamento</h1>

      <div class="grid lg:grid-cols-3 gap-8">
        <!-- Form -->
        <div class="lg:col-span-2">
          <form @submit.prevent="handleUpdateOrcamento" class="space-y-6">
            <!-- Client Info -->
            <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 p-6 border border-transparent dark:border-slate-700/50">
              <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Informações do Cliente</h2>
              <div class="space-y-4">
                <div>
                  <div class="flex items-center justify-between mb-2">
                    <button
                      type="button"
                      @click="openClientesModal"
                      class="text-left text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      Nome do Cliente * 
                    </button>
                    <button
                      type="button"
                      @click="clearCliente"
                      class="text-xs text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    >
                      Limpar
                    </button>
                  </div>
                  <input
                    v-model="form.client_name"
                    type="text"
                    placeholder="João Silva"
                    class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email do Cliente
                  </label>
                  <input
                    v-model="form.client_email"
                    type="email"
                    placeholder="cliente@example.com"
                    class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Telefone
                  </label>
                  <input
                    v-model="form.client_phone"
                    type="tel"
                    placeholder="+351 xxx xxx xxx"
                    class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Morada
                  </label>
                  <div class="relative">
                    <input
                      v-model="form.client_address"
                      type="text"
                      placeholder="Rua, número"
                      class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      @input="onAddressInput(form.client_address)"
                      @focus="onAddressInput(form.client_address)"
                      @blur="hideAddressSuggestions"
                    />
                    <div
                      v-if="addressSuggestions.length || addressLoading"
                      class="absolute z-20 mt-1 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg max-h-56 overflow-auto"
                    >
                      <div v-if="addressLoading" class="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">A procurar...</div>
                      <button
                        v-for="s in addressSuggestions"
                        :key="s.label"
                        type="button"
                        class="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 text-sm"
                        @mousedown.prevent="selectAddress(s)"
                      >
                        <div class="font-medium text-gray-900 dark:text-white">{{ s.label }}</div>
                        <div class="text-xs text-gray-500 dark:text-gray-400 flex gap-1">
                          <span v-if="s.postal">{{ s.postal }}</span>
                          <span v-if="s.locality">• {{ s.locality }}</span>
                        </div>
                      </button>
                      <div v-if="!addressLoading && addressSuggestions.length === 0" class="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">Nenhuma sugestão.</div>
                    </div>
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Código Postal
                  </label>
                  <input
                    v-model="form.client_postal_code"
                    type="text"
                    placeholder="1234-567"
                    class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Localidade
                  </label>
                  <input
                    v-model="form.client_locality"
                    type="text"
                    placeholder="Cidade / Localidade"
                    class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <!-- Items -->
            <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 p-6 border border-transparent dark:border-slate-700/50">
              <div class="mb-6">
                <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Itens do Orçamento</h2>
                
                <!-- Modo de Preço -->
                <div class="flex gap-6 mb-6">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="pricingMode"
                      type="radio"
                      value="unit"
                      class="w-4 h-4 text-blue-600"
                    />
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">💲 Preço Unitário</span>
                  </label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="pricingMode"
                      type="radio"
                      value="total"
                      class="w-4 h-4 text-blue-600"
                    />
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">💰 Preço Total</span>
                  </label>
                </div>
              </div>
              
              <div v-for="(item, index) in form.items" :key="index" class="mb-6 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                <div class="flex justify-between items-center mb-4">
                  <h3 class="font-semibold text-gray-900 dark:text-white">Item {{ index + 1 }}</h3>
                  <button
                    v-if="form.items.length > 1"
                    @click="removeItem(index)"
                    type="button"
                    class="text-red-600 dark:text-red-400 hover:text-red-700"
                  >
                    ✕
                  </button>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Descrição *
                    </label>
                    <input
                      v-model="item.description"
                      type="text"
                      placeholder="Descrição do serviço"
                      class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      required
                    />
                  </div>

                  <div v-if="pricingMode === 'unit'">
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Quantidade *
                    </label>
                    <input
                      v-model.number="item.quantity"
                      type="number"
                      placeholder="1"
                      min="1"
                      class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      @input="calculateTotal"
                      required
                    />
                  </div>
                </div>

                <!-- Modo Unitário -->
                <div v-if="pricingMode === 'unit'" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Preço Unitário (€) *
                    </label>
                    <input
                      v-model.number="item.unit_price"
                      type="number"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      @input="calculateTotal"
                      required
                    />
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subtotal
                    </label>
                    <input
                      type="text"
                      :value="'€' + (item.quantity * item.unit_price).toFixed(2)"
                      disabled
                      class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-100 dark:bg-slate-600 text-gray-600 dark:text-gray-400"
                    />
                  </div>
                </div>
              </div>

              <!-- Modo Total: Linha Final com Preço Total Geral -->
              <div v-if="pricingMode === 'total'" class="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  💰 Preço Total Geral (€) *
                </label>
                <input
                  v-model.number="totalPrice"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  class="w-full px-4 py-3 border-2 border-blue-400 dark:border-blue-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-lg font-semibold bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                />
                <p class="text-sm text-gray-600 dark:text-gray-400 mt-2">Este é o valor total do orçamento</p>
              </div>

              <button
                @click="addItem"
                type="button"
                class="w-full px-4 py-2 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-blue-600 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 font-semibold"
              >
                + Adicionar Item
              </button>
            </div>

            <!-- Notes -->
            <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 p-6 border border-transparent dark:border-slate-700/50">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notas Adicionais
              </label>
              <textarea
                v-model="form.notes"
                placeholder="Condições de pagamento, prazos, etc..."
                rows="4"
                class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              ></textarea>
            </div>

            <!-- Submit -->
            <button
              type="submit"
              :disabled="loading"
              class="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {{ loading ? 'A atualizar...' : 'Atualizar Orçamento' }}
            </button>
          </form>
        </div>

        <!-- Preview -->
        <div class="lg:col-span-1">
          <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 p-6 sticky top-20 border border-transparent dark:border-slate-700/50">
            <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4">Resumo</h2>
            
            <div class="space-y-3 mb-6 text-sm text-gray-600 dark:text-gray-400">
              <div v-if="form.client_name">
                <span class="font-medium">Cliente:</span> {{ form.client_name }}
              </div>
              <div>
                <span class="font-medium">Itens:</span> {{ form.items.length }}
              </div>
              <div class="flex justify-between items-center pt-4 border-t-2 border-gray-200 dark:border-slate-700 font-semibold text-lg">
                <span>Total:</span>
                <span class="text-blue-600 dark:text-blue-400">€{{ (typeof totalAmount === 'number' ? totalAmount : 0).toFixed(2) }}</span>
              </div>
            </div>

            <div class="space-y-2 text-xs text-gray-500 dark:text-gray-400">
              <p>✓ Guardado em Cloud</p>
              <p>✓ Com o seu logo</p>
              <p>✓ Pronto para enviar</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Selecionar Cliente -->
    <div
      v-if="showClientesModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      @click.self="closeClientesModal"
    >
      <div class="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-lg shadow-xl dark:shadow-slate-900/50 overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b dark:border-slate-700">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Selecionar Cliente</h3>
          <button @click="closeClientesModal" class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">✕</button>
        </div>
        <div class="max-h-[60vh] overflow-y-auto overflow-x-auto">
          <div v-if="clientes.length === 0" class="p-6 text-center text-gray-500 dark:text-gray-400 text-sm">
            Nenhum cliente registado ainda.
          </div>
          <table v-else class="min-w-full text-sm text-left">
            <thead class="bg-gray-50 dark:bg-slate-700/50 border-b dark:border-slate-700">
              <tr>
                <th class="px-3 sm:px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Nome</th>
                <th class="px-3 sm:px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap hidden sm:table-cell">Email</th>
                <th class="px-3 sm:px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Telemóvel</th>
                <th class="px-3 sm:px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap hidden md:table-cell">Morada</th>
                <th class="px-3 sm:px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap hidden md:table-cell">C. Postal</th>
                <th class="px-3 sm:px-6 py-3 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap hidden lg:table-cell">Localidade</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="c in clientes"
                :key="c.id"
                @click="selectCliente(c.id)"
                class="hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer border-b dark:border-slate-700 last:border-0"
              >
                <td class="px-3 sm:px-6 py-3 font-medium text-gray-900 dark:text-white">{{ c.name || 'Sem nome' }}</td>
                <td class="px-3 sm:px-6 py-3 text-gray-700 dark:text-gray-300 hidden sm:table-cell">{{ c.email || '—' }}</td>
                <td class="px-3 sm:px-6 py-3 text-gray-700 dark:text-gray-300">{{ c.phone || '—' }}</td>
                <td class="px-3 sm:px-6 py-3 text-gray-700 dark:text-gray-300 hidden md:table-cell">{{ c.address || '—' }}</td>
                <td class="px-3 sm:px-6 py-3 text-gray-700 dark:text-gray-300 hidden md:table-cell">{{ c.postal_code || '—' }}</td>
                <td class="px-3 sm:px-6 py-3 text-gray-700 dark:text-gray-300 hidden lg:table-cell">{{ c.locality || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="px-6 py-4 border-t dark:border-slate-700 flex justify-end gap-3">
          <button @click="closeClientesModal" class="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">Cancelar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useUser } from '../composables/useUser'
import Navbar from '../components/Navbar.vue'

const router = useRouter()
const route = useRoute()
const orcamentoId = route.params.id
const { currentUser, userProfile, displayName, loadUserProfile, clearUser } = useUser()
const loading = ref(false)
const pricingMode = ref('unit')
const totalPrice = ref(0)
const clientes = ref([])
const selectedClienteId = ref('')
const showClientesModal = ref(false)
const addressSuggestions = ref([])
const addressLoading = ref(false)
let addressTimer

const form = ref({
  client_name: '',
  client_email: '',
  client_phone: '',
  client_address: '',
  client_postal_code: '',
  client_locality: '',
  items: [
    { description: '', quantity: 1, unit_price: 0 }
  ],
  notes: ''
})

const totalAmount = computed(() => {
  if (pricingMode.value === 'total') {
    return totalPrice.value
  } else {
    return form.value.items.reduce((sum, item) => {
      return sum + (item.quantity * item.unit_price)
    }, 0)
  }
})

const calculateTotal = () => {
  // Trigger reactivity
  form.value = { ...form.value }
}

const addItem = () => {
  form.value.items.push({
    description: '',
    quantity: 1,
    unit_price: 0
  })
}

const removeItem = (index) => {
  form.value.items.splice(index, 1)
}

const onAddressInput = (text) => {
  clearTimeout(addressTimer)
  addressTimer = setTimeout(() => fetchAddressSuggestions(text), 250)
}

const hideAddressSuggestions = () => {
  setTimeout(() => { addressSuggestions.value = [] }, 150)
}

const fetchAddressSuggestions = async (text) => {
  if (!text || text.length < 3) {
    addressSuggestions.value = []
    return
  }
  const apiKey = import.meta.env.VITE_GEOAPIFY_KEY
  if (!apiKey) {
    console.warn('VITE_GEOAPIFY_KEY em falta para sugestões de morada')
    return
  }

  addressLoading.value = true
  try {
    const url = `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(text)}&filter=countrycode:pt&limit=5&apiKey=${apiKey}`
    const res = await fetch(url)
    const data = await res.json()
    addressSuggestions.value = (data.features || []).map(f => {
      const p = f.properties || {}
      const street = [p.street || p.road || p.residential || p.name].filter(Boolean)[0] || ''
      const house = p.housenumber || ''
      const streetLine = [street, house].filter(Boolean).join(' ').trim()
      const city = p.city || p.town || p.village || p.hamlet || p.suburb || ''
      const country = p.country || ''
      return {
        label: streetLine || p.formatted || '',
        postal: p.postcode || p.postal_code || '',
        locality: [city, country].filter(Boolean).join(', ')
      }
    }).filter(s => s.label)
  } catch (err) {
    console.error('Erro a obter sugestões de morada:', err)
  } finally {
    addressLoading.value = false
  }
}

const selectAddress = (s) => {
  form.value.client_address = s.label
  if (s.postal) {
    form.value.client_postal_code = s.postal
  }
  if (s.locality) {
    form.value.client_locality = s.locality
  }
  addressSuggestions.value = []
}

const handleLogout = async () => {
  await supabase.auth.signOut()
  clearUser()
  router.push('/')
}

const handleSettings = () => {
  router.push('/perfil')
}

const initializeUser = async () => {
  const { user } = await loadUserProfile()
  if (!user) {
    router.push('/login')
  }
}

const loadClientes = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('clientes')
      .select('*')
      .eq('user_id', user.id)
      .order('name', { ascending: true })

    clientes.value = data || []
  } catch (err) {
    console.error('Erro ao carregar clientes:', err)
  }
}

const applyCliente = () => {
  const cliente = clientes.value.find(c => c.id === selectedClienteId.value)
  if (!cliente) return

  form.value.client_name = cliente.name || ''
  form.value.client_email = cliente.email || ''
  form.value.client_phone = cliente.phone || ''
  form.value.client_address = cliente.address || ''
  form.value.client_postal_code = cliente.postal_code || ''
  form.value.client_locality = cliente.locality || ''
}

const clearCliente = () => {
  selectedClienteId.value = ''
  form.value.client_name = ''
  form.value.client_email = ''
  form.value.client_phone = ''
  form.value.client_address = ''
  form.value.client_postal_code = ''
  form.value.client_locality = ''
}

const openClientesModal = () => {
  showClientesModal.value = true
}

const closeClientesModal = () => {
  showClientesModal.value = false
}

const selectCliente = (id) => {
  selectedClienteId.value = id
  applyCliente()
  closeClientesModal()
}

const handleUpdateOrcamento = async () => {
  loading.value = true

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { error } = await supabase
      .from('orcamentos')
      .update({
        client_name: form.value.client_name,
        client_email: form.value.client_email,
        client_phone: form.value.client_phone,
        client_address: form.value.client_address,
        client_postal_code: form.value.client_postal_code,
        client_locality: form.value.client_locality,
        items: form.value.items,
        notes: form.value.notes,
        total: totalAmount.value
      })
      .eq('id', orcamentoId)
      .eq('user_id', user.id)

    if (error) {
      console.error('Erro:', error)
      alert('Erro ao atualizar orçamento')
      return
    }

    router.push(`/orcamento/${orcamentoId}`)
  } catch (err) {
    console.error('Erro:', err)
    alert('Erro ao atualizar orçamento')
  } finally {
    loading.value = false
  }
}

const loadOrcamento = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { data, error } = await supabase
      .from('orcamentos')
      .select('*')
      .eq('id', orcamentoId)
      .eq('user_id', user.id)
      .maybeSingle()

    if (error || !data) {
      console.error('Erro ao carregar orçamento:', error)
      router.push('/orcamentos')
      return
    }

    // Preencher formulário com dados existentes
    form.value = {
      client_name: data.client_name || '',
      client_email: data.client_email || '',
      client_phone: data.client_phone || '',
      client_address: data.client_address || '',
      client_postal_code: data.client_postal_code || '',
      client_locality: data.client_locality || '',
      items: data.items || [{ description: '', quantity: 1, unit_price: 0 }],
      notes: data.notes || ''
    }
  } catch (err) {
    console.error('Erro:', err)
    router.push('/orcamentos')
  }
}

onMounted(async () => {
  await loadUserProfile()
  await loadClientes()
  await loadOrcamento()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    router.push('/login')
  }
})

watch(selectedClienteId, applyCliente)
</script>
