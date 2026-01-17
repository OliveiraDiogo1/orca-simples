<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navbar -->
    <nav class="bg-white shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div class="flex items-center gap-6">
          <router-link to="/dashboard" class="flex items-center gap-2">
            <img src="/images/logo_app.png" alt="EstiMates" class="h-10" />
            <span class="text-xl font-bold text-blue-600">EstiMates</span>
          </router-link>
          <div class="flex items-center gap-4">
            <router-link to="/orcamentos" class="text-gray-700 hover:text-blue-600 font-medium">Orçamentos</router-link>
            <router-link to="/clientes" class="text-gray-700 hover:text-blue-600 font-medium">Clientes</router-link>
          </div>
        </div>
        <div v-if="currentUser" class="flex items-center gap-4">
          <div class="relative">
            <button
              @click="showDropdown = !showDropdown"
              class="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
              <span class="font-medium">{{ displayName }}</span>
              <svg :class="['w-4 h-4 transition-transform', showDropdown ? 'rotate-180' : '']" viewBox="0 0 24 24" fill="currentColor">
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
            </div>
          </div>
          <button
            @click="handleLogout"
            title="Logout"
            class="p-2 text-gray-600 hover:text-red-600 transition"
          >
            <img src="/images/logout.svg" alt="Logout" class="h-6 w-6" />
          </button>
        </div>
      </div>
    </nav>

    <!-- Content -->
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <router-link to="/orcamentos" class="text-blue-600 hover:text-blue-700 mb-6 inline-block">
        ← Voltar aos Orçamentos
      </router-link>

      <div v-if="loading" class="text-center text-gray-500 py-12">
        <p>Carregando orçamento...</p>
      </div>

      <div v-else-if="orcamento" class="space-y-6">
        <!-- Header with Actions -->
        <div class="bg-white rounded-lg shadow-md p-6 flex justify-between items-start">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Orçamento</h1>
            <p class="text-gray-600 mt-2">
              Criado em {{ formatDate(orcamento.created_at) }}
            </p>
          </div>
          <div class="space-y-2">
            <span :class="getStatusClass(orcamento.status)" class="block px-4 py-2 rounded-lg text-sm font-semibold text-center">
              {{ getStatusLabel(orcamento.status) }}
            </span>
            <div class="space-x-2 flex">
              <button
                @click="downloadPDF"
                class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-semibold"
              >
                📥 Descarregar PDF
              </button>
              <button
                @click="editOrcamento"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-semibold"
              >
                ✏️ Editar
              </button>
            </div>
          </div>
        </div>

        <!-- Preview -->
        <div class="bg-white rounded-lg shadow-md p-8">
          <!-- Company Info -->
          <div class="border-b-2 border-gray-200 pb-6 mb-6 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <img
                v-if="userProfile?.logo_url"
                :src="userProfile.logo_url"
                alt="Logo da Empresa"
                class="h-16 w-auto object-contain"
              />
              <div>
                <h2 class="text-2xl font-bold text-gray-900">{{ userProfile?.company_name }}</h2>
                <p class="text-gray-600">{{ userProfile?.full_name }}</p>
                <p v-if="userProfile?.email" class="text-gray-600">{{ userProfile.email }}</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-gray-600 text-sm">ORÇAMENTO #{{ orcamento.id.substring(0, 8).toUpperCase() }}</p>
            </div>
          </div>

          <!-- Orçamento Title -->
          <div class="mb-8">
            <h3 class="text-xl font-semibold text-gray-900">Para: {{ orcamento.client_name }}</h3>
            <p v-if="orcamento.client_email" class="text-gray-600">{{ orcamento.client_email }}</p>
            <p v-if="orcamento.client_phone" class="text-gray-600">{{ orcamento.client_phone }}</p>
            <p v-if="orcamento.client_address" class="text-gray-600">{{ orcamento.client_address }}</p>
            <p v-if="orcamento.client_postal_code" class="text-gray-600">{{ orcamento.client_postal_code }}</p>
          </div>

          <!-- Items Table -->
          <div class="mb-8">
            <table class="w-full border-collapse">
              <thead>
                <tr class="border-b-2 border-gray-300">
                  <th class="text-left py-3 px-4 font-semibold text-gray-900">Descrição</th>
                  <template v-if="!isTotalMode">
                    <th class="text-center py-3 px-4 font-semibold text-gray-900 w-24">Qtd</th>
                    <th class="text-right py-3 px-4 font-semibold text-gray-900 w-32">Preço Unit.</th>
                    <th class="text-right py-3 px-4 font-semibold text-gray-900 w-32">Total</th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in orcamento.items" :key="index" class="border-b border-gray-200">
                  <td class="py-3 px-4 text-gray-900">{{ item.description }}</td>
                  <template v-if="!isTotalMode">
                    <td class="py-3 px-4 text-center text-gray-900">{{ item.quantity }}</td>
                    <td class="py-3 px-4 text-right text-gray-900">€{{ Number(item.unit_price || 0).toFixed(2) }}</td>
                    <td class="py-3 px-4 text-right font-semibold text-gray-900">
                      €{{ Number((item.quantity || 0) * (item.unit_price || 0)).toFixed(2) }}
                    </td>
                  </template>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Totals -->
          <div class="flex justify-end mb-8">
            <div class="w-64">
              <div class="flex justify-between py-3 border-t-2 border-gray-300 font-semibold text-lg">
                <span>Total:</span>
                <span class="text-blue-600">€{{ parseFloat(orcamento.total).toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div v-if="orcamento.notes" class="bg-gray-50 p-4 rounded-lg">
            <h4 class="font-semibold text-gray-900 mb-2">Notas:</h4>
            <p class="text-gray-600 whitespace-pre-wrap">{{ orcamento.notes }}</p>
          </div>
        </div>

        <!-- Status Actions -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="font-semibold text-gray-900 mb-4">Atualizar Status</h3>
          <div class="flex gap-3">
            <button
              @click="updateStatus('approved')"
              :disabled="orcamento.status === 'approved'"
              class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
            >
              ✓ Aprovar
            </button>
            <button
              @click="updateStatus('rejected')"
              :disabled="orcamento.status === 'rejected'"
              class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-semibold"
            >
              ✕ Rejeitar
            </button>
            <button
              @click="updateStatus('completed')"
              :disabled="orcamento.status === 'completed'"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
            >
              ✓ Completar
            </button>
            <button
              @click="deleteOrcamento"
              class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-semibold ml-auto"
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </div>

      <div v-else class="text-center text-gray-500 py-12">
        <p>Orçamento não encontrado</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useUser } from '../composables/useUser'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const router = useRouter()
const route = useRoute()
const { currentUser, userProfile, displayName, loadUserProfile, clearUser } = useUser()
const orcamento = ref(null)
const loading = ref(true)
const showDropdown = ref(false)

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('pt-PT', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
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

// Detect if this orçamento was created in Total mode
const isTotalMode = computed(() => {
  if (!orcamento.value || !orcamento.value.items) return false
  const subtotalSum = orcamento.value.items.reduce((sum, item) => {
    const qty = Number(item.quantity || 0)
    const unit = Number(item.unit_price || 0)
    return sum + (qty * unit)
  }, 0)
  const total = Number(orcamento.value.total || 0)
  // If there are no per-item subtotals but a final total exists, treat as Total mode
  return subtotalSum <= 0 && total > 0
})

const loadOrcamento = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { data } = await supabase
      .from('orcamentos')
      .select('*')
      .eq('id', route.params.id)
      .eq('user_id', user.id)
      .maybeSingle()

    orcamento.value = data

    if (!data) {
      router.push('/orcamentos')
    }
  } catch (err) {
    console.error('Erro ao carregar orçamento:', err)
    router.push('/orcamentos')
  } finally {
    loading.value = false
  }
}

const initializeUser = async () => {
  await loadUserProfile()
}

const updateStatus = async (newStatus) => {
  try {
    const { error } = await supabase
      .from('orcamentos')
      .update({ status: newStatus })
      .eq('id', orcamento.value.id)

    if (error) throw error

    orcamento.value.status = newStatus
  } catch (err) {
    console.error('Erro ao atualizar status:', err)
    alert('Erro ao atualizar status')
  }
}

const deleteOrcamento = async () => {
  if (!confirm('Tem certeza que deseja eliminar este orçamento?')) {
    return
  }

  try {
    const { error } = await supabase
      .from('orcamentos')
      .delete()
      .eq('id', orcamento.value.id)

    if (error) throw error

    router.push('/orcamentos')
  } catch (err) {
    console.error('Erro ao eliminar:', err)
    alert('Erro ao eliminar orçamento')
  }
}

const downloadPDF = async () => {
  try {
    const doc = new jsPDF()
    
    // Configurações
    const pageWidth = doc.internal.pageSize.width
    const pageHeight = doc.internal.pageSize.height
    const margin = 20
    let yPos = margin

    // --- LOGO E CABEÇALHO ESQUERDO ---
    const logoSize = 50 // Logo maior
    const logoBoxHeight = 60
    const logoBoxWidth = 80
    
    // Caixa escura para logo (similar ao template)
    doc.setFillColor(60, 60, 60) // Cinza escuro
    doc.rect(margin, yPos, logoBoxWidth, logoBoxHeight, 'F')
    
    // Logo ou texto da empresa
    if (userProfile.value?.logo_url) {
      try {
        const img = await loadImage(userProfile.value.logo_url)
        // Centralizar logo na caixa
        const logoX = margin + (logoBoxWidth - logoSize) / 2
        const logoY = yPos + (logoBoxHeight - logoSize) / 2
        doc.addImage(img, 'PNG', logoX, logoY, logoSize, logoSize)
      } catch (err) {
        console.log('Logo não pôde ser carregado, usando texto')
        // Se não houver logo, mostrar texto
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(14)
        doc.setFont('helvetica', 'bold')
        const companyText = userProfile.value?.company_name || userProfile.value?.full_name || 'EMPRESA'
        const textLines = doc.splitTextToSize(companyText, logoBoxWidth - 10)
        doc.text(textLines, margin + 5, yPos + logoBoxHeight / 2, { align: 'left', baseline: 'middle' })
        doc.setTextColor(0, 0, 0)
      }
    } else {
      // Sem logo, mostrar texto na caixa
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      const companyText = userProfile.value?.company_name || userProfile.value?.full_name || 'EMPRESA'
      const textLines = doc.splitTextToSize(companyText, logoBoxWidth - 10)
      doc.text(textLines, margin + 5, yPos + logoBoxHeight / 2, { align: 'left', baseline: 'middle' })
      doc.setTextColor(0, 0, 0)
    }

    // --- INFORMAÇÕES TOPO DIREITO (Data e Total) ---
    const rightX = pageWidth - margin
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text(`Data: ${formatDate(orcamento.value.created_at)}`, rightX, yPos, { align: 'right' })
    
    yPos += 6
    const totalValue = Number(orcamento.value.total || 0).toFixed(2)
    doc.text(`Custo Total: ${totalValue}€ + IVA`, rightX, yPos, { align: 'right' })

    yPos += logoBoxHeight - 6

    // --- SEÇÃO "DE:" E "PARA:" ---
    const leftColX = margin
    const rightColX = pageWidth / 2 + 10
    const colWidth = (pageWidth - margin * 2) / 2 - 10

    // DE:
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('De:', leftColX, yPos)
    yPos += 6
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(userProfile.value?.full_name || '', leftColX, yPos)
    
    // Construir endereço completo
    const addressParts = []
    if (userProfile.value?.email) addressParts.push(userProfile.value.email)
    // Nota: endereço físico não está no perfil, mas podemos adicionar depois
    
    if (addressParts.length > 0) {
      yPos += 5
      doc.text(addressParts[0], leftColX, yPos)
    }

    // PARA:
    yPos -= (addressParts.length > 0 ? 5 : 0) + 6
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Para:', rightColX, yPos)
    yPos += 6
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(orcamento.value.client_name || '', rightColX, yPos)
    
    if (orcamento.value.client_email) {
      yPos += 5
      doc.text(orcamento.value.client_email, rightColX, yPos)
    }
    
    if (orcamento.value.client_address) {
      yPos += 5
      doc.text(orcamento.value.client_address, rightColX, yPos)
    }
    
    if (orcamento.value.client_postal_code) {
      yPos += 5
      doc.text(orcamento.value.client_postal_code, rightColX, yPos)
    }

    // Ajustar yPos para o maior dos dois lados
    const deHeight = 6 + 6 + (addressParts.length > 0 ? 5 : 0)
    const paraHeight = 6 + 6 + (orcamento.value.client_email ? 5 : 0) + 
                      (orcamento.value.client_address ? 5 : 0) + 
                      (orcamento.value.client_postal_code ? 5 : 0)
    yPos = margin + logoBoxHeight + Math.max(deHeight, paraHeight) + 15

    // --- BARRA PRETA COM "DESCRIÇÃO" ---
    doc.setFillColor(0, 0, 0) // Preto
    const barHeight = 8
    doc.rect(margin, yPos, pageWidth - margin * 2, barHeight, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('Descrição', margin + 5, yPos + barHeight / 2, { baseline: 'middle' })
    doc.setTextColor(0, 0, 0)
    
    yPos += barHeight + 10

    // --- ITENS ---
    if (isTotalMode.value) {
      // Modo Total - apenas descrições
      orcamento.value.items.forEach((item, index) => {
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        const lines = doc.splitTextToSize(`• ${item.description}`, pageWidth - margin * 2)
        doc.text(lines, margin, yPos)
        yPos += lines.length * 5 + 3
      })
    } else {
      // Modo normal - tabela
      const tableHeaders = [['Descrição', 'Qtd', 'Preço Unit.', 'Total']]
      const tableRows = orcamento.value.items.map(item => [
        item.description,
        item.quantity?.toString() || '0',
        `€${Number(item.unit_price || 0).toFixed(2)}`,
        `€${Number((item.quantity || 0) * (item.unit_price || 0)).toFixed(2)}`
      ])

      autoTable(doc, {
        startY: yPos,
        head: tableHeaders,
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [0, 0, 0],
          textColor: 255,
          fontStyle: 'bold',
          halign: 'left'
        },
        columnStyles: {
          0: { cellWidth: 'auto' },
          1: { cellWidth: 30, halign: 'center' },
          2: { cellWidth: 40, halign: 'right' },
          3: { cellWidth: 40, halign: 'right' }
        },
        styles: {
          fontSize: 10,
          cellPadding: 5
        },
        margin: { left: margin, right: margin }
      })

      yPos = (doc.lastAutoTable?.finalY || yPos) + 10
    }

    // --- TOTAL NO RODAPÉ ---
    yPos += 10
    const totalText = `${totalValue}€ + IVA`
    
    // Caixa preta pequena com "Total"
    const totalBoxWidth = 30
    const totalBoxHeight = 10
    doc.setFillColor(0, 0, 0)
    doc.rect(pageWidth - margin - totalBoxWidth - 60, yPos - 2, totalBoxWidth, totalBoxHeight, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Total', pageWidth - margin - totalBoxWidth - 60 + totalBoxWidth / 2, yPos + 3, { align: 'center', baseline: 'middle' })
    
    // Valor total ao lado
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text(totalText, pageWidth - margin, yPos + 3, { align: 'right', baseline: 'middle' })
    
    yPos += 15
    
    // Barra preta final
    doc.setFillColor(0, 0, 0)
    doc.rect(margin, yPos, pageWidth - margin * 2, 3, 'F')

    // --- OBSERVAÇÕES ---
    if (orcamento.value.notes) {
      yPos += 15
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      const lines = doc.splitTextToSize(orcamento.value.notes, pageWidth - (margin * 2))
      doc.text(lines, margin, yPos)
    }

    // --- SALVAR ---
    const orcamentoId = orcamento.value.id ? orcamento.value.id.substring(0, 8).toUpperCase() : '---'
    const clientNameSafe = (orcamento.value.client_name || 'Cliente').replace(/[^a-z0-9]/gi, '_')
    const fileName = `Orcamento_${clientNameSafe}_${orcamentoId}.pdf`
    doc.save(fileName)

  } catch (err) {
    console.error('Erro ao gerar PDF:', err)
    alert('Erro ao gerar PDF. Verifique os dados e tente novamente.')
  }
}

// Função auxiliar para carregar imagem
const loadImage = (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'Anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

const editOrcamento = () => {
  router.push(`/orcamento/editar/${orcamento.value.id}`)
}

onMounted(async () => {
  await initializeUser()
  await loadOrcamento()
})
</script>
