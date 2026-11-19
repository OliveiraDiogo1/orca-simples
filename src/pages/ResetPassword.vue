<template>
  <h1>Recuperar palavra-passe</h1>
  <p class="lead">Indique o seu email e enviamos um link para definir uma nova palavra-passe.</p>

  <form class="auth-form" novalidate @submit.prevent="handleReset">
    <div>
      <label for="email" class="l">Email</label>
      <input id="email" v-model.trim="email" type="email" class="field" placeholder="nome@empresa.pt" autocomplete="email" required />
    </div>

    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-if="success" class="alert success" role="status">{{ success }}</p>

    <button type="submit" class="btn primary lg block" :disabled="loading">
      {{ loading ? 'A enviar...' : 'Enviar link' }}
    </button>
  </form>

  <p class="mt-4 text-center">
    <router-link to="/login" class="inline-link">Voltar a entrar</router-link>
  </p>
</template>

<script setup>
import { ref } from 'vue'
import { supabase } from '../lib/supabase'

const email = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)

const handleReset = async () => {
  error.value = ''
  success.value = ''

  if (!email.value) {
    error.value = 'Indique o seu email.'
    return
  }

  loading.value = true

  try {
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.value, {
      redirectTo: `${window.location.origin}/update-password`
    })

    if (resetError) {
      error.value = resetError.message || 'Não foi possível enviar o email de recuperação.'
      return
    }

    success.value = 'Email enviado. Verifique a caixa de entrada para definir a nova palavra-passe.'
  } catch (err) {
    console.error('Erro ao pedir recuperação:', err)
    error.value = 'Não foi possível enviar o email. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
