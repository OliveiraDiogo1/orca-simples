<template>
  <h1>Confirme o seu email</h1>
  <p class="lead">
    <template v-if="email">
      Enviámos um código de 6 dígitos para <strong>{{ email }}</strong>.
    </template>
    <template v-else>Introduza o código de 6 dígitos enviado para o seu email.</template>
  </p>

  <form class="auth-form" novalidate @submit.prevent="handleVerify">
    <div v-if="!route.query.email">
      <label for="email" class="l">Email</label>
      <input id="email" v-model.trim="email" type="email" class="field" autocomplete="email" required />
    </div>

    <div>
      <label for="code" class="l">Código</label>
      <input
        id="code"
        v-model="token"
        inputmode="numeric"
        autocomplete="one-time-code"
        maxlength="6"
        class="field code-input"
        placeholder="000000"
        required
        @input="token = token.replace(/\D/g, '')"
      />
    </div>

    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success" role="status">{{ success }}</p>

    <button type="submit" class="btn primary lg block" :disabled="loading">
      {{ loading ? 'A verificar...' : 'Confirmar email' }}
    </button>
  </form>

  <div class="row-between mt-4">
    <button type="button" class="inline-link" :disabled="resending" @click="resend">
      {{ resending ? 'A reenviar...' : 'Reenviar código' }}
    </button>
    <router-link to="/login" class="inline-link">Voltar a entrar</router-link>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useToast } from '../composables/useToast'

const route = useRoute()
const router = useRouter()
const toast = useToast()

const email = ref(route.query.email || '')
const token = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)
const resending = ref(false)

const ensureProfile = async (user) => {
  const meta = user.user_metadata || {}

  const { error: profileError } = await supabase
    .from('user_profiles')
    .upsert({
      id: user.id,
      full_name: meta.full_name || '',
      company_name: meta.company_name || '',
      email: user.email || ''
    }, { onConflict: 'id' })

  return profileError
}

const handleVerify = async () => {
  error.value = ''
  success.value = ''

  if (!email.value) {
    error.value = 'Indique o email usado no registo.'
    return
  }

  if (token.value.length !== 6) {
    error.value = 'Introduza o código de 6 dígitos.'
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
      error.value = 'Código inválido ou expirado. Peça um novo código.'
      return
    }

    const user = data.user || data.session?.user

    if (!user) {
      error.value = 'Não foi possível validar a conta. Registe-se novamente.'
      return
    }

    const profileError = await ensureProfile(user)

    if (profileError) {
      console.error('Erro ao criar perfil:', profileError)
      toast.error('Email confirmado, mas não foi possível criar o perfil. Complete os dados em Perfil e empresa.')
    }

    success.value = data.session ? 'Email confirmado.' : 'Email confirmado. Já pode entrar.'
    setTimeout(() => router.push(data.session ? '/dashboard' : '/login'), 800)
  } catch (err) {
    console.error('Erro ao verificar email:', err)
    error.value = 'Não foi possível verificar o código. Tente novamente.'
  } finally {
    loading.value = false
  }
}

const resend = async () => {
  error.value = ''
  success.value = ''

  if (!email.value) {
    error.value = 'Indique o email usado no registo.'
    return
  }

  resending.value = true

  try {
    const { error: resendError } = await supabase.auth.resend({ type: 'signup', email: email.value })

    if (resendError) {
      error.value = resendError.message || 'Não foi possível reenviar o código.'
      return
    }

    success.value = 'Código reenviado. Verifique o seu email.'
  } catch (err) {
    console.error('Erro ao reenviar código:', err)
    error.value = 'Não foi possível reenviar o código.'
  } finally {
    resending.value = false
  }
}

onMounted(async () => {
  if (email.value) {
    return
  }

  const { data: { session } } = await supabase.auth.getSession()

  if (session?.user?.email) {
    email.value = session.user.email
  }
})
</script>
