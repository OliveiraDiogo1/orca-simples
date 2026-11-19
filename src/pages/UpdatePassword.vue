<template>
  <h1>Nova palavra-passe</h1>
  <p v-if="!linkError" class="lead">Defina a nova palavra-passe da sua conta.</p>

  <p v-if="linkError" class="alert error mt-3" role="alert">
    {{ linkError }}
    <router-link to="/reset-password" class="inline-link">Pedir novo link</router-link>
  </p>

  <form v-else class="auth-form" novalidate @submit.prevent="handleUpdate">
    <div>
      <label for="password" class="l">Nova palavra-passe</label>
      <input id="password" v-model="password" type="password" class="field" autocomplete="new-password" required />
      <p class="help">Mínimo de {{ MIN_PASSWORD_LENGTH }} caracteres.</p>
    </div>
    <div>
      <label for="confirm-password" class="l">Confirmar palavra-passe</label>
      <input id="confirm-password" v-model="confirmPassword" type="password" class="field" autocomplete="new-password" required />
    </div>

    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success" role="status">{{ success }}</p>

    <button type="submit" class="btn primary lg block" :disabled="loading || Boolean(success)">
      {{ loading ? 'A atualizar...' : 'Atualizar palavra-passe' }}
    </button>
  </form>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { MIN_PASSWORD_LENGTH, validatePassword } from '../utils/validation'

const router = useRouter()

const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const success = ref('')
const linkError = ref('')
const loading = ref(false)

const handleUpdate = async () => {
  error.value = validatePassword(password.value, confirmPassword.value)

  if (error.value) {
    return
  }

  loading.value = true

  try {
    const { error: updateError } = await supabase.auth.updateUser({ password: password.value })

    if (updateError) {
      error.value = updateError.message || 'Não foi possível atualizar a palavra-passe.'
      return
    }

    success.value = 'Palavra-passe atualizada. A redirecionar para o início de sessão...'

    setTimeout(async () => {
      await supabase.auth.signOut()
      router.push('/login')
    }, 1500)
  } catch (err) {
    console.error('Erro ao atualizar palavra-passe:', err)
    error.value = 'Não foi possível atualizar a palavra-passe. Tente novamente.'
  } finally {
    loading.value = false
  }
}

const restoreRecoverySession = async () => {
  const hashParams = new URLSearchParams(window.location.hash.substring(1))
  const accessToken = hashParams.get('access_token')
  const refreshToken = hashParams.get('refresh_token')

  if (hashParams.get('type') === 'recovery' && accessToken) {
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken || ''
    })

    if (sessionError) {
      linkError.value = 'O link de recuperação é inválido ou expirou.'
      return
    }

    window.history.replaceState(null, '', window.location.pathname)
    return
  }

  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    linkError.value = 'Sessão inválida. Peça um novo link de recuperação.'
  }
}

onMounted(async () => {
  try {
    await restoreRecoverySession()
  } catch (err) {
    console.error('Erro ao processar o link de recuperação:', err)
    linkError.value = 'Não foi possível processar o link de recuperação.'
  }
})
</script>
