<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center py-12 px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="flex items-center gap-3 justify-center mb-4">
          <img src="/images/logo_app.png" alt="EstiMates" class="h-12" />
          <span class="text-2xl font-bold text-blue-600 dark:text-blue-400">EstiMates</span>
        </div>
        <p class="text-gray-600 dark:text-gray-400">Definir Nova Palavra-passe</p>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-lg dark:shadow-slate-900/30 p-8 space-y-5 border border-transparent dark:border-slate-700/50">
        <p v-if="!error" class="text-sm text-gray-700 dark:text-gray-300 mb-4">
          Defina a sua nova palavra-passe abaixo.
        </p>

        <form @submit.prevent="handleUpdate" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nova Palavra-passe</label>
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              required
            />
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">Mínimo 6 caracteres</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirme a Palavra-passe</label>
            <input
              v-model="confirmPassword"
              type="password"
              placeholder="••••••••"
              class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              required
            />
          </div>

          <div v-if="error" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {{ error }}
          </div>
          <div v-if="success" class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm">
            {{ success }}
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-60"
          >
            {{ loading ? 'A atualizar...' : 'Atualizar Palavra-passe' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)

const handleUpdate = async () => {
  error.value = ''
  success.value = ''

  if (password.value !== confirmPassword.value) {
    error.value = 'As palavras-passe não coincidem'
    return
  }

  if (password.value.length < 6) {
    error.value = 'A palavra-passe deve ter no mínimo 6 caracteres'
    return
  }

  loading.value = true

  try {
    const { error: updateError } = await supabase.auth.updateUser({
      password: password.value
    })

    if (updateError) {
      error.value = updateError.message || 'Erro ao atualizar palavra-passe'
      return
    }

    success.value = 'Palavra-passe atualizada com sucesso! A terminar sessão...'
    
    // Terminar sessão e redirecionar para login após 2 segundos
    setTimeout(async () => {
      await supabase.auth.signOut()
      router.push('/login')
    }, 2000)
  } catch (err) {
    error.value = 'Erro ao atualizar. Tente novamente.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  console.log('UpdatePassword mounted')
  console.log('Current URL:', window.location.href)
  console.log('Hash:', window.location.hash)
  
  // Verificar se há tokens no hash (quando vem do link de email)
  const hashParams = new URLSearchParams(window.location.hash.substring(1))
  const accessToken = hashParams.get('access_token')
  const refreshToken = hashParams.get('refresh_token')
  const type = hashParams.get('type')

  console.log('Token type:', type)
  console.log('Has access token:', !!accessToken)

  // Se for uma recuperação de password via email
  if (type === 'recovery' && accessToken) {
    try {
      console.log('Setting session from recovery link...')
      // Definir a sessão com os tokens do URL
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken || ''
      })

      if (sessionError) {
        console.error('Session error:', sessionError)
        error.value = 'Link de recuperação inválido ou expirado. Solicite um novo.'
        return
      }

      console.log('Session set successfully')
      // Limpar o hash da URL
      window.history.replaceState(null, '', window.location.pathname)
    } catch (err) {
      console.error('Error processing recovery link:', err)
      error.value = 'Erro ao processar link de recuperação.'
    }
  } else {
    console.log('No recovery token in URL, checking existing session...')
    // Verificar se já tem sessão válida
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      console.log('No valid session found')
      error.value = 'Sessão inválida. Por favor, solicite um novo link de recuperação.'
    } else {
      console.log('Valid session found')
    }
  }
})
</script>
