<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navbar -->
    <nav class="bg-white shadow-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div class="flex items-center gap-10">
          <router-link to="/dashboard" class="flex items-center gap-3">
            <img src="/images/logo_app.png" alt="EstiMates" class="h-10" />
            <span class="text-xl font-bold text-blue-600">EstiMates</span>
          </router-link>
          <div class="flex items-center gap-6">
            <router-link to="/orcamentos" class="text-gray-700 hover:text-blue-600 font-medium">Orçamentos</router-link>
            <router-link to="/clientes" class="text-gray-700 hover:text-blue-600 font-medium">Clientes</router-link>
          </div>
        </div>
        <div class="flex items-center gap-4">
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
    <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <router-link to="/dashboard" class="text-blue-600 hover:text-blue-700 mb-6 inline-block">
        ← Voltar ao Dashboard
      </router-link>

      <h1 class="text-3xl font-bold text-gray-900 mb-8">Meu Perfil</h1>

      <div v-if="loading" class="text-center text-gray-500 py-12">
        <p>Carregando dados...</p>
      </div>

      <div v-else class="space-y-6">
        <!-- Profile Info -->
        <div class="bg-white rounded-lg shadow-md p-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Informações Pessoais</h2>

          <form @submit.prevent="handleUpdateProfile" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Nome Completo
              </label>
              <input
                v-model="editForm.full_name"
                type="text"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                :value="userProfile?.email || ''"
                type="email"
                disabled
                class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
              />
              <p class="text-xs text-gray-500 mt-2">O email não pode ser alterado</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Nome da Empresa
              </label>
              <input
                v-model="editForm.company_name"
                type="text"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <!-- Error Message -->
            <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {{ error }}
            </div>

            <!-- Success Message -->
            <div v-if="success" class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              {{ success }}
            </div>

            <button
              type="submit"
              :disabled="updating"
              class="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {{ updating ? 'Guardando...' : 'Guardar Alterações' }}
            </button>
          </form>
        </div>

        <!-- Company Logo -->
        <div class="bg-white rounded-lg shadow-md p-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Logo da Empresa</h2>

          <div class="space-y-4">
            <div v-if="logoUrl" class="bg-gray-100 p-6 rounded-lg text-center">
              <img :src="logoUrl" alt="Logo" class="max-h-32 mx-auto mb-4" />
              <p class="text-gray-600 text-sm mb-4">Logo atual</p>
              <button
                @click="deleteLogo"
                type="button"
                class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
              >
                🗑️ Remover Logo
              </button>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Carregar Nova Logo
              </label>
              <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
                <input
                  type="file"
                  @change="handleLogoUpload"
                  accept="image/*"
                  class="hidden"
                  ref="logoInput"
                />
                <button
                  @click="$refs.logoInput.click()"
                  type="button"
                  class="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  📸 Selecionar Imagem
                </button>
                <p class="text-gray-500 text-sm mt-2">JPG, PNG até 5MB</p>
              </div>
            </div>

            <div v-if="uploadingLogo" class="text-center text-blue-600">
              <p>Enviando logo...</p>
            </div>
          </div>
        </div>

        <!-- Account Security -->
        <div class="bg-white rounded-lg shadow-md p-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-6">Segurança da Conta</h2>

          <form @submit.prevent="handleChangePassword" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Nova Palavra-passe
              </label>
              <input
                v-model="passwordForm.new_password"
                type="password"
                placeholder="••••••••"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <p class="text-xs text-gray-500 mt-2">Mínimo 6 caracteres</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Confirme a Palavra-passe
              </label>
              <input
                v-model="passwordForm.confirm_password"
                type="password"
                placeholder="••••••••"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div v-if="passwordError" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {{ passwordError }}
            </div>

            <div v-if="passwordSuccess" class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              {{ passwordSuccess }}
            </div>

            <button
              type="submit"
              :disabled="updatingPassword"
              class="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {{ updatingPassword ? 'Alterando...' : 'Alterar Palavra-passe' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useUser } from '../composables/useUser'

const router = useRouter()
const { currentUser, userProfile, displayName, loadUserProfile, updateUserName, clearUser } = useUser()
const loading = ref(true)
const updating = ref(false)
const updatingPassword = ref(false)
const uploadingLogo = ref(false)
const logoUrl = ref(null)
const logoInput = ref(null)
const showDropdown = ref(false)

const editForm = reactive({
  full_name: '',
  company_name: ''
})

const passwordForm = reactive({
  new_password: '',
  confirm_password: ''
})

const error = ref('')
const success = ref('')
const passwordError = ref('')
const passwordSuccess = ref('')

const handleLogout = async () => {
  await supabase.auth.signOut()
  clearUser()
  router.push('/')
}

const handleSettings = () => {
  router.push('/perfil')
}

const initializeUser = async () => {
  try {
    // Carregar perfil do composable
    const { user, profile } = await loadUserProfile()
    if (!user) {
      router.push('/login')
      return
    }

    // Se o perfil não existir, criar com dados do metadata
    if (!profile) {
      const meta = user.user_metadata || {}
      const { data: newProfile, error: createError } = await supabase
        .from('user_profiles')
        .insert({
          id: user.id,
          full_name: meta.full_name || '',
          company_name: meta.company_name || '',
          email: user.email
        })
        .select()
        .single()

      if (!createError && newProfile) {
        editForm.full_name = newProfile.full_name || ''
        editForm.company_name = newProfile.company_name || ''
        updateUserName(newProfile.full_name || '')
        // Recarregar perfil para atualizar estado
        await loadUserProfile(true)
      } else {
        // Se falhou a criação, usar dados temporários
        editForm.full_name = meta.full_name || ''
        editForm.company_name = meta.company_name || ''
        if (meta.full_name) {
          updateUserName(meta.full_name)
        }
      }
    } else {
      editForm.full_name = profile.full_name || ''
      editForm.company_name = profile.company_name || ''

      // Load logo if exists
      if (profile.logo_url) {
        logoUrl.value = profile.logo_url
      }
    }
  } catch (err) {
    console.error('Erro ao carregar perfil:', err)
  } finally {
    loading.value = false
  }
}

const handleUpdateProfile = async () => {
  error.value = ''
  success.value = ''
  updating.value = true

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({
        full_name: editForm.full_name,
        company_name: editForm.company_name
      })
      .eq('id', user.id)

    if (updateError) throw updateError

    // Atualizar o nome no composable
    updateUserName(editForm.full_name || '')
    
    // Recarregar perfil para atualizar estado
    await loadUserProfile(true)

    success.value = 'Perfil atualizado com sucesso!'
    setTimeout(() => {
      success.value = ''
    }, 3000)
  } catch (err) {
    error.value = 'Erro ao atualizar perfil'
  } finally {
    updating.value = false
  }
}

const handleLogoUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  // Validações básicas
  if (!file.type.startsWith('image/')) {
    alert('Por favor selecione um arquivo de imagem')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('A imagem não pode ser maior que 5MB')
    return
  }

  uploadingLogo.value = true

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}-logo.${fileExt}`
    const filePath = `logos/${fileName}`

    // Upload file
    const { error: uploadError } = await supabase.storage
      .from('company-logos')
      .upload(filePath, file, {
        upsert: true,
        cacheControl: '3600',
        contentType: file.type || 'image/jpeg'
      })

    if (uploadError) throw uploadError

    // Get public URL
    const { data } = supabase.storage
      .from('company-logos')
      .getPublicUrl(filePath)

    logoUrl.value = data.publicUrl

    // Update profile
    await supabase
      .from('user_profiles')
      .update({ logo_url: data.publicUrl })
      .eq('id', user.id)

  } catch (err) {
    console.error('Erro ao fazer upload da logo:', err)
    alert(`Erro ao fazer upload da logo: ${err?.message || 'verifique permissões do bucket Storage'}`)
  } finally {
    uploadingLogo.value = false
    event.target.value = ''
  }
}

const deleteLogo = async () => {
  if (!confirm('Tem certeza que deseja remover a logo?')) {
    return
  }

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('user_profiles')
      .update({ logo_url: null })
      .eq('id', user.id)

    logoUrl.value = null
  } catch (err) {
    console.error('Erro ao remover logo:', err)
    alert('Erro ao remover logo')
  }
}

const handleChangePassword = async () => {
  passwordError.value = ''
  passwordSuccess.value = ''

  if (passwordForm.new_password !== passwordForm.confirm_password) {
    passwordError.value = 'As palavras-passe não coincidem'
    return
  }

  if (passwordForm.new_password.length < 6) {
    passwordError.value = 'A palavra-passe deve ter no mínimo 6 caracteres'
    return
  }

  updatingPassword.value = true

  try {
    const { error: updateError } = await supabase.auth.updateUser({
      password: passwordForm.new_password
    })

    if (updateError) throw updateError

    passwordSuccess.value = 'Palavra-passe alterada com sucesso!'
    passwordForm.new_password = ''
    passwordForm.confirm_password = ''

    setTimeout(() => {
      passwordSuccess.value = ''
    }, 3000)
  } catch (err) {
    passwordError.value = 'Erro ao alterar palavra-passe'
  } finally {
    updatingPassword.value = false
  }
}

onMounted(initializeUser)
</script>
