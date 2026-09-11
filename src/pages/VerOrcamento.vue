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
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      <router-link to="/orcamentos" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-4 sm:mb-6 inline-block text-sm sm:text-base">
        ← Voltar aos Orçamentos
      </router-link>

      <div v-if="loading" class="text-center text-gray-500 dark:text-gray-400 py-12">
        <p>Carregando orçamento...</p>
      </div>

      <div v-else-if="orcamento" class="space-y-6">
        <!-- Header with Actions -->
        <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 border border-transparent dark:border-slate-700/50 p-4 sm:p-6">
          <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div>
              <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Orçamento</h1>
              <p class="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
                Criado em {{ formatDate(orcamento.created_at) }}
              </p>
            </div>
            <div class="space-y-2">
              <span :class="getStatusClass(orcamento.status)" class="block px-4 py-2 rounded-lg text-sm font-semibold text-center">
                {{ getStatusLabel(orcamento.status) }}
              </span>
              <div class="flex gap-2">
                <button
                  @click="downloadPDF"
                  class="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs sm:text-sm font-semibold"
                >
                  📥 PDF
                </button>
                <button
                  @click="editOrcamento"
                  class="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-xs sm:text-sm font-semibold"
                >
                  ✏️ Editar
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Preview -->
        <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 border border-transparent dark:border-slate-700/50 p-4 sm:p-8">
          <!-- Company Info -->
          <div class="border-b-2 border-gray-200 dark:border-slate-700 pb-6 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div class="flex items-center gap-4">
              <img
                v-if="userProfile?.logo_url"
                :src="userProfile.logo_url"
                alt="Logo da Empresa"
                class="h-12 sm:h-16 w-auto object-contain"
              />
              <div>
                <h2 class="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{{ userProfile?.company_name }}</h2>
                <p class="text-gray-600 dark:text-gray-400 text-sm sm:text-base">{{ userProfile?.full_name }}</p>
                <p v-if="userProfile?.email" class="text-gray-600 dark:text-gray-400 text-sm sm:text-base">{{ userProfile.email }}</p>
              </div>
            </div>
            <div class="sm:text-right">
              <p class="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">ORÇAMENTO #{{ orcamento.id.substring(0, 8).toUpperCase() }}</p>
            </div>
          </div>

          <!-- Orçamento Title -->
          <div class="mb-6 sm:mb-8">
            <h3 class="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">Para: {{ orcamento.client_name }}</h3>
            <p v-if="orcamento.client_email" class="text-gray-600 dark:text-gray-400">{{ orcamento.client_email }}</p>
            <p v-if="orcamento.client_phone" class="text-gray-600 dark:text-gray-400">{{ orcamento.client_phone }}</p>
            <p v-if="orcamento.client_address" class="text-gray-600 dark:text-gray-400">{{ orcamento.client_address }}</p>
            <p v-if="orcamento.client_postal_code" class="text-gray-600 dark:text-gray-400">{{ orcamento.client_postal_code }}</p>
          </div>

          <!-- Items Table -->
          <div class="mb-6 sm:mb-8 overflow-x-auto -mx-4 sm:mx-0">
            <table class="w-full border-collapse min-w-[400px]">
              <thead>
                <tr class="border-b-2 border-gray-300 dark:border-slate-600">
                  <th class="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Descrição</th>
                  <template v-if="!isTotalMode">
                    <th class="text-center py-3 px-4 font-semibold text-gray-900 dark:text-white w-24">Qtd</th>
                    <th class="text-right py-3 px-4 font-semibold text-gray-900 dark:text-white w-32">Preço Unit.</th>
                    <th class="text-right py-3 px-4 font-semibold text-gray-900 dark:text-white w-32">Total</th>
                  </template>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in orcamento.items" :key="index" class="border-b border-gray-200 dark:border-slate-700">
                  <td class="py-3 px-4 text-gray-900 dark:text-white">{{ item.description }}</td>
                  <template v-if="!isTotalMode">
                    <td class="py-3 px-4 text-center text-gray-900 dark:text-white">{{ item.quantity }}</td>
                    <td class="py-3 px-4 text-right text-gray-900 dark:text-white">€{{ Number(item.unit_price || 0).toFixed(2) }}</td>
                    <td class="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white">
                      €{{ Number((item.quantity || 0) * (item.unit_price || 0)).toFixed(2) }}
                    </td>
                  </template>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Totals -->
          <div class="flex justify-end mb-6 sm:mb-8">
            <div class="w-full sm:w-64">
              <div class="flex justify-between py-3 border-t-2 border-gray-300 dark:border-slate-600 font-semibold text-base sm:text-lg">
                <span class="dark:text-white">Total:</span>
                <span class="text-blue-600 dark:text-blue-400">€{{ parseFloat(orcamento.total).toFixed(2) }}</span>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div v-if="orcamento.notes" class="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
            <h4 class="font-semibold text-gray-900 dark:text-white mb-2">Notas:</h4>
            <p class="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{{ orcamento.notes }}</p>
          </div>
        </div>

        <!-- Status Actions -->
        <div class="bg-white dark:bg-slate-800 rounded-lg shadow-md dark:shadow-slate-900/30 border border-transparent dark:border-slate-700/50 p-4 sm:p-6">
          <h3 class="font-semibold text-gray-900 dark:text-white mb-4">Atualizar Status</h3>
          <div class="flex flex-wrap gap-2 sm:gap-3">
            <button
              @click="updateStatus('approved')"
              :disabled="orcamento.status === 'approved'"
              class="px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold text-xs sm:text-sm"
            >
              ✓ Aprovar
            </button>
            <button
              @click="updateStatus('rejected')"
              :disabled="orcamento.status === 'rejected'"
              class="px-3 sm:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-semibold text-xs sm:text-sm"
            >
              ✕ Rejeitar
            </button>
            <button
              @click="updateStatus('completed')"
              :disabled="orcamento.status === 'completed'"
              class="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold text-xs sm:text-sm"
            >
              ✓ Completar
            </button>
            <button
              @click="deleteOrcamento"
              class="px-3 sm:px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-semibold text-xs sm:text-sm sm:ml-auto"
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      </div>

      <div v-else class="text-center text-gray-500 dark:text-gray-400 py-12">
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
import Navbar from '../components/Navbar.vue'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const router = useRouter()
const route = useRoute()
const { currentUser, userProfile, displayName, loadUserProfile, clearUser } = useUser()
const orcamento = ref(null)
const loading = ref(true)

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

    // --- LOGO NO TOPO ESQUERDO (tamanho original) ---
    let logoHeight = 0
    let logoWidth = 0
    let logoY = yPos
    
    if (userProfile.value?.logo_url) {
      try {
        const img = await loadImage(userProfile.value.logo_url)
        // Usar dimensões originais da imagem
        const imgWidth = img.width
        const imgHeight = img.height
        
        // Calcular escala para caber na página (máximo 70mm de largura)
        const maxWidth = 70
        const scale = imgWidth > maxWidth ? maxWidth / imgWidth : 1
        logoWidth = imgWidth * scale
        logoHeight = imgHeight * scale
        
        // Adicionar logo no tamanho original (escalado se necessário)
        doc.addImage(img, 'PNG', margin, logoY, logoWidth, logoHeight)
      } catch (err) {
        console.log('Logo não pôde ser carregado')
        logoHeight = 0
      }
    }

    // Se não houver logo, criar caixa escura com texto
    if (!userProfile.value?.logo_url || logoHeight === 0) {
      const logoBoxHeight = 50
      const logoBoxWidth = 80
      doc.setFillColor(60, 60, 60) // Cinza escuro
      doc.rect(margin, logoY, logoBoxWidth, logoBoxHeight, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      const companyText = userProfile.value?.company_name || userProfile.value?.full_name || 'EMPRESA'
      const textLines = doc.splitTextToSize(companyText, logoBoxWidth - 10)
      doc.text(textLines, margin + 5, logoY + logoBoxHeight / 2, { align: 'left', baseline: 'middle' })
      doc.setTextColor(0, 0, 0)
      logoHeight = logoBoxHeight
      logoWidth = logoBoxWidth
    }

    // --- INFORMAÇÕES DA EMPRESA AO LADO DO LOGO ---
    const companyInfoX = margin + logoWidth + 15
    let companyInfoY = logoY + 5
    
    if (userProfile.value?.company_name) {
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(40, 40, 40)
      doc.text(`Empresa: ${userProfile.value.company_name}`, companyInfoX, companyInfoY)
      companyInfoY += 7
    }

    if (userProfile.value?.full_name) {
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(80, 80, 80)
      doc.text(`Nome: ${userProfile.value.full_name}`, companyInfoX, companyInfoY)
      companyInfoY += 6
    }

    if (userProfile.value?.email) {
      doc.setFontSize(9)
      doc.setTextColor(100, 100, 100)
      doc.text(userProfile.value.email, companyInfoX, companyInfoY)
    }

    // --- NÚMERO DO ORÇAMENTO E DATA NO TOPO DIREITO ---
    const rightX = pageWidth - margin
    const topRightY = logoY
    
    // Número do orçamento destacado
    const orcamentoId = orcamento.value.id ? orcamento.value.id.substring(0, 8).toUpperCase() : '---'
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text('ORÇAMENTO', rightX, topRightY, { align: 'right' })
    
    doc.setFontSize(10)
    doc.setTextColor(60, 60, 60)
    doc.text(`#${orcamentoId}`, rightX, topRightY + 6, { align: 'right' })
    
    // Data
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 100, 100)
    doc.text(`Data: ${formatDate(orcamento.value.created_at)}`, rightX, topRightY + 14, { align: 'right' })
    
    // Validade (opcional - 30 dias)
    const validadeDate = new Date(orcamento.value.created_at)
    validadeDate.setDate(validadeDate.getDate() + 30)
    const validadeStr = validadeDate.toLocaleDateString('pt-PT', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
    doc.text(`Válido até: ${validadeStr}`, rightX, topRightY + 20, { align: 'right' })

    // Atualizar yPos após logo e informações (espaçamento equilibrado)
    yPos = logoY + logoHeight + 12

    // --- SEÇÃO "DE:" E "PARA:" ---
    const leftColX = margin
    const rightColX = pageWidth / 2 + 15
    let deY = yPos
    let paraY = yPos

    // Linha divisória sutil
    doc.setDrawColor(220, 220, 220)
    doc.setLineWidth(0.5)
    doc.line(margin, yPos - 4, pageWidth - margin, yPos - 4)

    // DE:
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text('De:', leftColX, deY)
    deY += 7
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(60, 60, 60)

    if (userProfile.value?.company_name) {
      doc.text(`Empresa: ${userProfile.value.company_name}`, leftColX, deY)
      deY += 5
    }

    if (userProfile.value?.full_name) {
      doc.text(`Nome: ${userProfile.value.full_name}`, leftColX, deY)
      deY += 5
    }

    if (userProfile.value?.email) {
      doc.text(userProfile.value.email, leftColX, deY)
      deY += 5
    }

    // PARA:
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(40, 40, 40)
    doc.text('Para:', rightColX, paraY)
    paraY += 7
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(60, 60, 60)
    
    doc.text(orcamento.value.client_name || '', rightColX, paraY)
    paraY += 5
    
    if (orcamento.value.client_email) {
      doc.text(orcamento.value.client_email, rightColX, paraY)
      paraY += 5
    }
    
    if (orcamento.value.client_phone) {
      doc.text(orcamento.value.client_phone, rightColX, paraY)
      paraY += 5
    }
    
    if (orcamento.value.client_address) {
      doc.text(orcamento.value.client_address, rightColX, paraY)
      paraY += 5
    }
    
    if (orcamento.value.client_postal_code) {
      doc.text(orcamento.value.client_postal_code, rightColX, paraY)
      paraY += 5
    }

    // Ajustar yPos para o maior dos dois lados
    yPos = Math.max(deY, paraY) + 12

    // --- ITENS (com suporte a paginação automática) ---
    if (isTotalMode.value) {
      // Modo Total - tabela simples com a coluna de descrição que quebra páginas automaticamente
      const tableHeaders = [['Descrição']]
      const tableRows = orcamento.value.items.map(item => [item.description])

      autoTable(doc, {
        startY: yPos,
        head: tableHeaders,
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [40, 40, 40],
          textColor: 255,
          fontStyle: 'bold',
          halign: 'left',
          fontSize: 10,
          cellPadding: 5
        },
        bodyStyles: {
          fontSize: 9,
          textColor: [60, 60, 60],
          cellPadding: 5
        },
        alternateRowStyles: {
          fillColor: [250, 250, 250]
        },
        columnStyles: {
          0: { cellWidth: 'auto', halign: 'left' }
        },
        styles: {
          cellPadding: 5,
          lineWidth: 0.1,
          lineColor: [220, 220, 220]
        },
        margin: { top: 20, bottom: 25, left: margin, right: margin },
        pageBreak: 'auto',
        rowPageBreak: 'auto'
      })

      yPos = (doc.lastAutoTable?.finalY || yPos) + 12
    } else {
      // Modo normal - tabela profissional melhorada com quebra automática de página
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
          fillColor: [40, 40, 40],
          textColor: 255,
          fontStyle: 'bold',
          halign: 'left',
          fontSize: 10,
          cellPadding: 5
        },
        bodyStyles: {
          fontSize: 9,
          textColor: [60, 60, 60],
          cellPadding: 5
        },
        alternateRowStyles: {
          fillColor: [250, 250, 250]
        },
        columnStyles: {
          0: { cellWidth: 'auto', halign: 'left' },
          1: { cellWidth: 25, halign: 'center' },
          2: { cellWidth: 35, halign: 'right' },
          3: { cellWidth: 35, halign: 'right', fontStyle: 'bold' }
        },
        styles: {
          cellPadding: 5,
          lineWidth: 0.1,
          lineColor: [220, 220, 220]
        },
        margin: { top: 20, bottom: 25, left: margin, right: margin },
        pageBreak: 'auto',
        rowPageBreak: 'auto'
      })

      yPos = (doc.lastAutoTable?.finalY || yPos) + 12
    }

    // --- TOTAIS ---
    const totalValue = Number(orcamento.value.total || 0)
    const neededTotalHeight = 40

    // Se não houver espaço suficiente para o bloco de total antes do rodapé, passa para a página seguinte
    if (yPos + neededTotalHeight > pageHeight - 25) {
      doc.addPage()
      yPos = margin
    }
    
    // Linha divisória antes dos totais
    doc.setDrawColor(200, 200, 200)
    doc.setLineWidth(0.5)
    doc.line(margin, yPos, pageWidth - margin, yPos)
    yPos += 10

    // Caixa preta com "Total" e valor ao lado
    const totalBoxWidth = 30
    const totalBoxHeight = 10
    const totalBoxX = pageWidth - margin - totalBoxWidth - 75
    const totalBoxY = yPos
    
    // Caixa preta com "Total"
    doc.setFillColor(40, 40, 40)
    doc.rect(totalBoxX, totalBoxY, totalBoxWidth, totalBoxHeight, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Total', totalBoxX + totalBoxWidth / 2, totalBoxY + totalBoxHeight / 2, { align: 'center', baseline: 'middle' })
    
    // Valor total ao lado da caixa
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    const totalText = `${totalValue.toFixed(2)}€ + IVA`
    doc.text(totalText, pageWidth - margin, totalBoxY + totalBoxHeight / 2, { align: 'right', baseline: 'middle' })
    
    yPos += totalBoxHeight + 12
    
    // Barra preta final
    doc.setFillColor(40, 40, 40)
    doc.rect(margin, yPos, pageWidth - margin * 2, 1.5, 'F')
    yPos += 10

    // --- OBSERVAÇÕES / NOTAS ---
    if (orcamento.value.notes) {
      const noteLines = doc.splitTextToSize(orcamento.value.notes, pageWidth - (margin * 2))
      const neededNotesHeight = 10 + (noteLines.length * 5) + 10

      // Se as notas não couberem na página atual, passar para a próxima
      if (yPos + neededNotesHeight > pageHeight - 25) {
        doc.addPage()
        yPos = margin
      }

      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(40, 40, 40)
      doc.text('Observações:', margin, yPos)
      yPos += 7
      
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(60, 60, 60)
      doc.text(noteLines, margin, yPos)
      yPos += noteLines.length * 5 + 10
    }

    // --- RODAPÉ COM INFORMAÇÕES ADICIONAIS E NUMERAÇÃO EM TODAS AS PÁGINAS ---
    const totalPages = doc.internal.getNumberOfPages()
    let footerText = 'Este orçamento é válido por 30 dias a partir da data de emissão.'
    if (userProfile.value?.company_name) {
      footerText += ` | ${userProfile.value.company_name}`
    }

    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i)
      doc.setFontSize(7.5)
      doc.setFont('helvetica', 'italic')
      doc.setTextColor(140, 140, 140)

      // Linha divisória sutil do rodapé
      doc.setDrawColor(225, 225, 225)
      doc.setLineWidth(0.3)
      doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16)

      // Texto de validade
      doc.text(footerText, margin, pageHeight - 10)

      // Numeração da página à direita
      const pageNumStr = `Página ${i} de ${totalPages}`
      doc.text(pageNumStr, pageWidth - margin, pageHeight - 10, { align: 'right' })
    }

    // --- SALVAR ---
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
