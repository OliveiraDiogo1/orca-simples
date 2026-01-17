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

    <!-- Main Content -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      <!-- Welcome Section -->
      <div class="mb-8 sm:mb-12">
        <h2 class="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">
          Bem-vindo ao seu Dashboard
        </h2>
        <p class="text-gray-600 text-base sm:text-lg">
          Gerencie seus orçamentos de forma rápida e fácil
        </p>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-gray-600 text-sm font-medium">Total de Orçamentos</h3>
          <p class="text-3xl font-bold text-blue-600 mt-2">{{ totalOrcamentos }}</p>
        </div>
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-gray-600 text-sm font-medium">Este Mês</h3>
          <p class="text-3xl font-bold text-green-600 mt-2">{{ orcamentosEstesMes }}</p>
        </div>
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-gray-600 text-sm font-medium">Valor Total</h3>
          <p class="text-3xl font-bold text-purple-600 mt-2">{{ valorTotal }}</p>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="grid md:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
        <div class="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h3 class="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Valor por Mês (€)</h3>
          <Bar :data="chartValueData" :options="chartOptions" />
        </div>
        <div class="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h3 class="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Quantidade por Mês</h3>
          <Line :data="chartCountData" :options="chartOptions" />
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="mb-8 sm:mb-12 flex gap-3 sm:gap-4">
        <router-link
          to="/orcamento/novo"
          class="inline-block px-4 sm:px-6 py-2 sm:py-3 bg-blue-600 text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          ➕ Novo Orçamento
        </router-link>
      </div>

      <!-- Recent Orçamentos -->
      <div class="bg-white rounded-lg shadow-md p-4 sm:p-8">
        <h3 class="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Orçamentos Recentes</h3>
        
        <div v-if="loading" class="text-center text-gray-500 py-8">
          <p>Carregando orçamentos...</p>
        </div>

        <div v-else-if="orcamentos.length === 0" class="text-center text-gray-500 py-8">
          <p class="text-lg">Nenhum orçamento criado ainda</p>
          <router-link
            to="/orcamento/novo"
            class="text-blue-600 hover:text-blue-700 font-semibold mt-2 inline-block"
          >
            Crie seu primeiro orçamento
          </router-link>
        </div>

        <div v-else class="overflow-x-auto -mx-4 sm:mx-0">
          <div class="inline-block min-w-full align-middle">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-100">
                <tr>
                  <th class="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Data</th>
                  <th class="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Cliente</th>
                  <th class="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Valor</th>
                  <th class="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Status</th>
                  <th class="px-3 sm:px-6 py-3 text-left text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">Ações</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="orcamento in orcamentos" :key="orcamento.id" class="hover:bg-gray-50">
                  <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-900 whitespace-nowrap">
                    {{ formatDate(orcamento.created_at) }}
                  </td>
                  <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-900">
                    <div class="max-w-[120px] sm:max-w-none truncate">{{ orcamento.client_name }}</div>
                  </td>
                  <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-900 whitespace-nowrap">
                    €{{ parseFloat(orcamento.total).toFixed(2) }}
                  </td>
                  <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm whitespace-nowrap">
                    <span :class="getStatusClass(orcamento.status)" class="px-2 sm:px-3 py-1 rounded-full text-xs font-semibold">
                      {{ orcamento.status }}
                    </span>
                  </td>
                  <td class="px-3 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm whitespace-nowrap">
                    <router-link
                      :to="`/orcamento/${orcamento.id}`"
                      class="text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      Ver
                    </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-if="orcamentos.length > 0" class="mt-6 text-center">
          <router-link
            to="/orcamentos"
            class="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Ver todos os orçamentos →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useUser } from '../composables/useUser'
import { Bar, Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const router = useRouter()
const { currentUser, userProfile, displayName, loadUserProfile, clearUser } = useUser()
const orcamentos = ref([])
const allOrcamentos = ref([])
const loading = ref(true)
const showDropdown = ref(false)
const totalOrcamentos = ref(0)
const orcamentosEstesMes = ref(0)
const valorTotal = ref('€0.00')

// Meses do ano
const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

// Dados dos gráficos
const chartValueData = computed(() => {
  const currentYear = new Date().getFullYear()
  const monthlyValues = Array(12).fill(0)
  
  allOrcamentos.value.forEach(orc => {
    const date = new Date(orc.created_at)
    if (date.getFullYear() === currentYear) {
      const month = date.getMonth()
      monthlyValues[month] += parseFloat(orc.total || 0)
    }
  })
  
  return {
    labels: monthNames,
    datasets: [{
      label: 'Valor (€)',
      data: monthlyValues,
      backgroundColor: 'rgba(37, 99, 235, 0.8)',
      borderColor: 'rgba(37, 99, 235, 1)',
      borderWidth: 1
    }]
  }
})

const chartCountData = computed(() => {
  const currentYear = new Date().getFullYear()
  const monthlyCounts = Array(12).fill(0)
  
  allOrcamentos.value.forEach(orc => {
    const date = new Date(orc.created_at)
    if (date.getFullYear() === currentYear) {
      const month = date.getMonth()
      monthlyCounts[month] += 1
    }
  })
  
  return {
    labels: monthNames,
    datasets: [{
      label: 'Quantidade',
      data: monthlyCounts,
      backgroundColor: 'rgba(34, 197, 94, 0.2)',
      borderColor: 'rgba(34, 197, 94, 1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4
    }]
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      display: false
    }
  },
  scales: {
    y: {
      beginAtZero: true
    }
  }
}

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
    if (!user) return

    // Carregar todos os orçamentos para os gráficos
    const { data: allData } = await supabase
      .from('orcamentos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    
    allOrcamentos.value = allData || []

    // Apenas os 5 mais recentes para a tabela
    orcamentos.value = allData?.slice(0, 5) || []

    // Calcular estatísticas
    totalOrcamentos.value = allData?.length || 0
    
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    orcamentosEstesMes.value = allData?.filter(o => {
      const date = new Date(o.created_at)
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear
    }).length || 0

    const total = allData?.reduce((sum, o) => sum + parseFloat(o.total), 0) || 0
    valorTotal.value = '€' + total.toFixed(2)
  } catch (err) {
    console.error('Erro ao carregar orçamentos:', err)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await initializeUser()
  await loadOrcamentos()
})
</script>
