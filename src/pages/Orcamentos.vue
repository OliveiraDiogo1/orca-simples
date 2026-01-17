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
              <router-link to="/orcamentos" class="text-blue-600 font-semibold">Orçamentos</router-link>
              <router-link to="/clientes" class="text-gray-700 hover:text-blue-600 font-medium">Clientes</router-link>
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
            
            <!-- Dropdown Menu -->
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
                  class="block px-4 py-3 text-blue-600 font-semibold hover:bg-gray-50 transition border-b"
                >
                  📋 Orçamentos
                </router-link>
                <router-link
                  to="/clientes"
                  class="block px-4 py-3 text-gray-700 hover:bg-gray-50 transition"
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
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      <router-link to="/dashboard" class="text-blue-600 hover:text-blue-700 mb-4 sm:mb-6 inline-block text-sm sm:text-base">
        ← Voltar ao Dashboard
      </router-link>

      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Meus Orçamentos</h1>

      <div v-if="loading" class="text-center text-gray-500 py-12">
        <p>Carregando orçamentos...</p>
      </div>

      <div v-else-if="orcamentos.length === 0" class="bg-white rounded-lg shadow-md p-8 sm:p-12 text-center">
        <p class="text-base sm:text-lg text-gray-600 mb-4 sm:mb-6">Nenhum orçamento encontrado</p>
        <router-link
          to="/orcamento/novo"
          class="inline-block px-4 sm:px-6 py-2 sm:py-3 bg-blue-600 text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-blue-700"
        >
          ➕ Criar Novo Orçamento
        </router-link>
      </div>

      <div v-else>
        <!-- Filters/Search -->
        <div class="mb-8 flex flex-col sm:flex-row gap-3 sm:gap-4">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Procurar por cliente..."
            class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <select
            v-model="filterStatus"
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="">Todos os Status</option>
            <option value="pending">Pendente</option>
            <option value="approved">Aprovado</option>
            <option value="rejected">Rejeitado</option>
            <option value="completed">Completado</option>
          </select>
        </div>

        <!-- Orçamentos List -->
        <div class="bg-white rounded-lg shadow-md overflow-hidden">
          <div class="overflow-x-auto -mx-4 sm:mx-0">
            <div class="inline-block min-w-full align-middle">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-100">
                  <tr>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Data</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Cliente</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Valor</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Status</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Ações</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr
                    v-for="orcamento in filteredOrcamentos"
                    :key="orcamento.id"
                    class="hover:bg-gray-50"
                  >
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-900 whitespace-nowrap">
                      {{ formatDate(orcamento.created_at) }}
                    </td>
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-900 font-medium">
                      <div class="max-w-[120px] sm:max-w-none truncate">{{ orcamento.client_name }}</div>
                    </td>
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-900 whitespace-nowrap">
                      €{{ parseFloat(orcamento.total).toFixed(2) }}
                    </td>
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm whitespace-nowrap">
                      <span :class="getStatusClass(orcamento.status)" class="px-2 sm:px-3 py-1 rounded-full text-xs font-semibold">
                        {{ getStatusLabel(orcamento.status) }}
                      </span>
                    </td>
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm space-x-2 sm:space-x-3 whitespace-nowrap">
                      <router-link
                        :to="`/orcamento/${orcamento.id}`"
                        class="text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        Ver
                      </router-link>
                      <button
                        @click="deleteOrcamento(orcamento.id)"
                        class="text-red-600 hover:text-red-700 font-semibold"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Create New -->
        <div class="mt-6 sm:mt-8 text-center">
          <router-link
            to="/orcamento/novo"
            class="inline-block px-4 sm:px-6 py-2 sm:py-3 bg-blue-600 text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-blue-700"
          >
            ➕ Novo Orçamento
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useUser } from '../composables/useUser'

const router = useRouter()
const { currentUser, userProfile, displayName, loadUserProfile, clearUser } = useUser()
const orcamentos = ref([])
const loading = ref(true)
const searchQuery = ref('')
const filterStatus = ref('')
const showDropdown = ref(false)

const filteredOrcamentos = computed(() => {
  return orcamentos.value.filter(o => {
    const matchesSearch = o.client_name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesStatus = !filterStatus.value || o.status === filterStatus.value
    return matchesSearch && matchesStatus
  })
})

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('pt-PT', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const getStatusClass = (status) => {
  const statusMap = {
    'pending': 'bg-yellow-100 text-yellow-800',
    'approved': 'bg-green-100 text-green-800',
    'rejected': 'bg-red-100 text-red-800',
    'completed': 'bg-blue-100 text-blue-800'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status) => {
  const labels = {
    'pending': 'Pendente',
    'approved': 'Aprovado',
    'rejected': 'Rejeitado',
    'completed': 'Completado'
  }
  return labels[status] || status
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

const loadOrcamentos = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { data } = await supabase
      .from('orcamentos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    orcamentos.value = data || []
  } catch (err) {
    console.error('Erro ao carregar orçamentos:', err)
  } finally {
    loading.value = false
  }
}

const deleteOrcamento = async (id) => {
  if (!confirm('Tem certeza que deseja eliminar este orçamento?')) {
    return
  }

  try {
    await supabase
      .from('orcamentos')
      .delete()
      .eq('id', id)

    orcamentos.value = orcamentos.value.filter(o => o.id !== id)
  } catch (err) {
    console.error('Erro ao eliminar orçamento:', err)
    alert('Erro ao eliminar orçamento')
  }
}

onMounted(async () => {
  await initializeUser()
  await loadOrcamentos()
})
</script>
