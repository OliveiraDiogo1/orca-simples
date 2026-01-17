<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navbar -->
    <nav class="bg-white shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-6 sm:gap-10">
            <!-- Logo -->
            <router-link to="/dashboard" class="flex items-center gap-2">
              <img src="/images/logo_app.png" alt="EstiMates" class="h-8 sm:h-10" />
              <span class="text-lg sm:text-xl font-bold text-blue-600">EstiMates</span>
            </router-link>

            <!-- Desktop Navigation -->
            <div class="hidden md:flex items-center gap-6">
              <router-link to="/orcamentos" class="text-gray-700 hover:text-blue-600 font-medium">Orçamentos</router-link>
              <router-link to="/clientes" class="text-blue-600 font-semibold">Clientes</router-link>
            </div>
          </div>

          <!-- User Menu -->
          <div v-if="currentUser" class="flex items-center gap-2">
            <div class="relative">
              <button
                @click="showDropdown = !showDropdown"
                class="flex items-center gap-1 px-2 sm:px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <span class="font-medium text-sm sm:text-base truncate max-w-[100px] sm:max-w-none">{{ displayName }}</span>
                <svg :class="['w-4 h-4 transition-transform flex-shrink-0', showDropdown ? 'rotate-180' : '']" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7 10l5 5 5-5z"></path>
                </svg>
              </button>
              <div
                v-if="showDropdown"
                @click="showDropdown = false"
                class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
              >
                <router-link
                  to="/perfil"
                  class="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-t-lg transition border-b"
                >
                  👤 Meu Perfil
                </router-link>
                <button
                  @click="handleSettings"
                  class="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 transition border-b"
                >
                  ⚙️ Definições
                </button>
                <!-- Mobile Menu Links -->
                <div class="md:hidden border-t">
                  <router-link
                    to="/orcamentos"
                    class="block px-4 py-3 text-gray-700 hover:bg-gray-50 transition border-b"
                  >
                    📋 Orçamentos
                  </router-link>
                  <router-link
                    to="/clientes"
                    class="block px-4 py-3 text-blue-600 font-semibold hover:bg-gray-50 transition"
                  >
                    👥 Clientes
                  </router-link>
                </div>
              </div>
            </div>
            <button
              @click="handleLogout"
              title="Logout"
              class="p-2 text-gray-600 hover:text-red-600 transition"
            >
              <img src="/images/logout.svg" alt="Logout" class="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Clientes</h1>

      <div class="grid lg:grid-cols-4 gap-6 lg:gap-8">
        <!-- Form -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Novo Cliente</h2>
            <form @submit.prevent="handleSave" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Nome *</label>
                <input v-model="form.name" type="text" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input v-model="form.email" type="email" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                <input v-model="form.phone" type="tel" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Morada</label>
                <div class="relative">
                  <input
                    v-model="form.address"
                    type="text"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    @input="onAddressInput(form.address)"
                    @focus="onAddressInput(form.address)"
                    @blur="hideAddressSuggestions"
                    placeholder="Rua, número"
                  />
                  <div
                    v-if="addressSuggestions.length || addressLoading"
                    class="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-auto"
                  >
                    <div v-if="addressLoading" class="px-4 py-3 text-sm text-gray-500">A procurar...</div>
                    <button
                      v-for="s in addressSuggestions"
                      :key="s.label"
                      type="button"
                      class="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
                      @mousedown.prevent="selectAddress(s)"
                    >
                      <div class="font-medium text-gray-900">{{ s.label }}</div>
                      <div class="text-xs text-gray-500 flex gap-1">
                        <span v-if="s.postal">{{ s.postal }}</span>
                        <span v-if="s.locality">• {{ s.locality }}</span>
                      </div>
                    </button>
                    <div v-if="!addressLoading && addressSuggestions.length === 0" class="px-4 py-3 text-sm text-gray-500">Nenhuma sugestão.</div>
                  </div>
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Código Postal</label>
                <input v-model="form.postal_code" type="text" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Localidade</label>
                <input v-model="form.locality" type="text" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Cidade / Localidade" />
              </div>
              <button type="submit" class="w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700">Guardar</button>
            </form>
          </div>
        </div>

        <!-- List -->
        <div class="lg:col-span-3">
          <div class="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg sm:text-xl font-semibold text-gray-900">Lista de Clientes</h2>
              <button @click="loadClientes" class="px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm border rounded hover:bg-gray-50">Atualizar</button>
            </div>
            <div v-if="loading" class="text-gray-500">Carregando...</div>
            <div v-else class="overflow-x-auto -mx-4 sm:mx-0">
              <div class="inline-block min-w-full align-middle">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-100">
                    <tr>
                      <th class="text-left py-2 px-2 sm:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">Nome</th>
                      <th class="text-left py-2 px-2 sm:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">Email</th>
                      <th class="text-left py-2 px-2 sm:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">Telefone</th>
                      <th class="text-left py-2 px-2 sm:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">Morada</th>
                      <th class="text-left py-2 px-2 sm:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">C. Postal</th>
                      <th class="text-left py-2 px-2 sm:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">Localidade</th>
                      <th class="text-right py-2 px-2 sm:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">Ações</th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="c in clientes" :key="c.id" class="hover:bg-gray-50">
                      <td class="py-2 px-2 sm:px-3 text-xs whitespace-nowrap">{{ c.name }}</td>
                      <td class="py-2 px-2 sm:px-3 text-xs whitespace-nowrap">
                        <div class="max-w-[120px] sm:max-w-none truncate">{{ c.email }}</div>
                      </td>
                      <td class="py-2 px-2 sm:px-3 text-xs whitespace-nowrap">{{ c.phone }}</td>
                      <td class="py-2 px-2 sm:px-3 text-xs">
                        <div class="max-w-[150px] sm:max-w-[200px] truncate">{{ c.address }}</div>
                      </td>
                      <td class="py-2 px-2 sm:px-3 text-xs whitespace-nowrap">{{ c.postal_code }}</td>
                      <td class="py-2 px-2 sm:px-3 text-xs whitespace-nowrap">
                        <div class="max-w-[100px] truncate">{{ c.locality }}</div>
                      </td>
                      <td class="py-2 px-2 sm:px-3 text-right whitespace-nowrap">
                        <button @click="startEdit(c)" class="text-blue-600 hover:text-blue-800 mr-1 text-xs">Editar</button>
                        <button @click="remove(c.id)" class="text-red-600 hover:text-red-800 text-xs">Eliminar</button>
                      </td>
                    </tr>
                    <tr v-if="clientes.length === 0">
                      <td colspan="7" class="py-4 text-center text-gray-500 text-xs sm:text-sm">Nenhum cliente encontrado.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useUser } from '../composables/useUser'

const router = useRouter()
const { currentUser, userProfile, displayName, loadUserProfile, clearUser } = useUser()
const showDropdown = ref(false)
const loading = ref(false)
const clientes = ref([])
const editingId = ref(null)
const addressSuggestions = ref([])
const addressLoading = ref(false)
let addressTimer

const form = ref({
  name: '',
  email: '',
  phone: '',
  address: '',
  postal_code: '',
  locality: ''
})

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
  loading.value = true
  try {
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    if (error) throw error
    clientes.value = data || []
  } catch (err) {
    console.error('Erro ao carregar clientes:', err)
    alert('Erro ao carregar clientes')
  } finally {
    loading.value = false
  }
}

const handleSave = async () => {
  loading.value = true
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (editingId.value) {
      const { error } = await supabase
        .from('clientes')
        .update({
          name: form.value.name,
          email: form.value.email,
          phone: form.value.phone,
          address: form.value.address,
          postal_code: form.value.postal_code,
          locality: form.value.locality
        })
        .eq('id', editingId.value)
        .eq('user_id', user.id)
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('clientes')
        .insert({
          user_id: user.id,
          name: form.value.name,
          email: form.value.email,
          phone: form.value.phone,
          address: form.value.address,
          postal_code: form.value.postal_code,
          locality: form.value.locality
        })
      if (error) throw error
    }

    form.value = { name: '', email: '', phone: '', address: '', postal_code: '', locality: '' }
    editingId.value = null
    await loadClientes()
  } catch (err) {
    console.error('Erro ao guardar cliente:', err)
    alert('Erro ao guardar cliente')
  } finally {
    loading.value = false
  }
}

const startEdit = (c) => {
  editingId.value = c.id
  form.value = {
    name: c.name || '',
    email: c.email || '',
    phone: c.phone || '',
    address: c.address || '',
    postal_code: c.postal_code || '',
    locality: c.locality || ''
  }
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
  form.value.address = s.label
  if (s.postal) {
    form.value.postal_code = s.postal
  }
  if (s.locality) {
    form.value.locality = s.locality
  }
  addressSuggestions.value = []
}

const remove = async (id) => {
  if (!confirm('Deseja eliminar este cliente?')) return
  try {
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase
      .from('clientes')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    if (error) throw error
    await loadClientes()
  } catch (err) {
    console.error('Erro ao eliminar cliente:', err)
    alert('Erro ao eliminar cliente')
  }
}

onMounted(async () => {
  await initializeUser()
  await loadClientes()
})
</script>
