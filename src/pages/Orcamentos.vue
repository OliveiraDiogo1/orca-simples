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
      <router-link to="/dashboard" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-4 sm:mb-6 inline-block text-sm sm:text-base">
        ← Voltar ao Dashboard
      </router-link>

      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6 sm:mb-8">Meus Orçamentos</h1>

      <div v-if="loading" class="text-center text-gray-500 dark:text-gray-400 py-12">
        <p>Carregando orçamentos...</p>
      </div>

      <div v-else-if="orcamentos.length === 0" class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 p-8 sm:p-12 text-center border border-transparent dark:border-slate-700/50">
        <p class="text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-4 sm:mb-6">Nenhum orçamento encontrado</p>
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
            class="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
          />
          <select
            v-model="filterStatus"
            class="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
          >
            <option value="">Todos os Status</option>
            <option value="pending">Pendente</option>
            <option value="approved">Aprovado</option>
            <option value="rejected">Rejeitado</option>
            <option value="completed">Completado</option>
          </select>
        </div>

        <!-- Orçamentos List -->
        <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 overflow-hidden border border-transparent dark:border-slate-700/50">
          <div class="overflow-x-auto -mx-4 sm:mx-0">
            <div class="inline-block min-w-full align-middle">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                <thead class="bg-gray-100 dark:bg-slate-700/50">
                  <tr>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Data</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Cliente</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Valor</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Status</th>
                    <th class="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">Ações</th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                  <tr
                    v-for="orcamento in filteredOrcamentos"
                    :key="orcamento.id"
                    class="hover:bg-gray-50 dark:hover:bg-slate-700/50"
                  >
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-900 dark:text-gray-200 whitespace-nowrap">
                      {{ formatDate(orcamento.created_at) }}
                    </td>
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-900 dark:text-gray-200 font-medium">
                      <div class="max-w-[120px] sm:max-w-none truncate">{{ orcamento.client_name }}</div>
                    </td>
                    <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-200 whitespace-nowrap">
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
                        class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold"
                      >
                        Ver
                      </router-link>
                      <button
                        @click="deleteOrcamento(orcamento.id)"
                        class="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold"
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
import Navbar from '../components/Navbar.vue'

const router = useRouter()
const { currentUser, userProfile, displayName, loadUserProfile, clearUser } = useUser()
const orcamentos = ref([])
const loading = ref(true)
const searchQuery = ref('')
const filterStatus = ref('')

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
    'pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    'approved': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    'rejected': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    'completed': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
  }
  return statusMap[status] || 'bg-gray-100 text-gray-800 dark:bg-slate-700 dark:text-gray-300'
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
