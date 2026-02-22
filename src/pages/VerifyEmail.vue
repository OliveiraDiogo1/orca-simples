<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center py-12 px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="flex items-center gap-3 justify-center mb-4">
          <img src="/images/logo_app.png" alt="EstiMates" class="h-12" />
          <span class="text-2xl font-bold text-blue-600 dark:text-blue-400">EstiMates</span>
        </div>
        <p class="text-gray-600 dark:text-gray-400">Confirme o seu email</p>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-lg dark:shadow-slate-900/30 p-8 space-y-5 border border-transparent dark:border-slate-700/50">
        <p class="text-sm text-gray-700 dark:text-gray-300">
          Enviámos um código de verificação para <strong>{{ email }}</strong>. Introduza-o abaixo para ativar a conta.
        </p>

        <form @submit.prevent="handleVerify" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Código</label>
            <input
              v-model="token"
              type="text"
              inputmode="numeric"
              maxlength="6"
              placeholder="6 dígitos"
              class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 tracking-widest text-center font-semibold"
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
            {{ loading ? 'A verificar...' : 'Confirmar Email' }}
          </button>
        </form>

        <div class="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <button @click="resend" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold" :disabled="resending">
            {{ resending ? 'A reenviar...' : 'Reenviar código' }}
          </button>
          <router-link to="/login" class="hover:text-blue-700 dark:hover:text-blue-300">Voltar ao login</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const route = useRoute()
const router = useRouter()
const email = ref(route.query.email || '')
const token = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)
const resending = ref(false)

const ensureEmail = () => {
  if (!email.value) {
    error.value = 'Email em falta. Volte ao registo ou login.'
    return false
  }
  return true
}

const handleVerify = async () => {
  error.value = ''
  success.value = ''
  if (!ensureEmail()) return
  if (!token.value || token.value.length < 6) {
    error.value = 'Introduza o código de 6 dígitos enviado por email.'
    return
  }
  loading.value = true
  try {
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: email.value,
      token: token.value,
      type: 'signup'
    })
    if (verifyError) {
      error.value = verifyError.message || 'Código inválido ou expirado.'
      return
    }
    // Após verificar, garantir que o perfil existe (usa metadata do utilizador)
    const { data: userData } = await supabase.auth.getUser()
    const u = userData?.user
    if (!u?.id) {
      error.value = 'Utilizador não encontrado após verificação. Registe-se novamente.'
      return
    }

    const meta = u.user_metadata || {}
    const { error: profileErr } = await supabase
      .from('user_profiles')
      .upsert({
        id: u.id,
        full_name: meta.full_name || '',
        company_name: meta.company_name || '',
        email: u.email || ''
      }, { onConflict: 'id' })

    if (profileErr) {
      error.value = profileErr.message || 'Erro ao criar perfil. Registe-se novamente.'
      return
    }

    if (data.session) {
      success.value = 'Email verificado com sucesso!'
      setTimeout(() => router.push('/dashboard'), 800)
    } else {
      success.value = 'Email verificado. Pode fazer login.'
      setTimeout(() => router.push('/login'), 800)
    }
  } catch (err) {
    error.value = 'Erro ao verificar. Tente novamente.'
  } finally {
    loading.value = false
  }
}

const resend = async () => {
  if (!ensureEmail()) return
  resending.value = true
  error.value = ''
  success.value = ''
  try {
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: email.value
    })
    if (resendError) {
      error.value = resendError.message || 'Não foi possível reenviar.'
      return
    }
    success.value = 'Código reenviado. Verifique o seu email.'
  } catch (err) {
    error.value = 'Erro ao reenviar.'
  } finally {
    resending.value = false
  }
}

onMounted(() => {
  if (!email.value && supabase.auth.getUser) {
    // tentativa de pré-preencher com utilizador atual se existir
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) {
        email.value = user.email
      }
    })
  }
})
</script>
