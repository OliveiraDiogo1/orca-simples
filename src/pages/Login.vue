<template>
  <h1>Entrar</h1>
  <p class="lead">Aceda à sua conta para gerir os orçamentos.</p>

  <form class="auth-form" novalidate @submit.prevent="handleLogin">
    <div>
      <label for="email" class="l">Email</label>
      <input id="email" v-model.trim="email" type="email" class="field" placeholder="nome@empresa.pt" autocomplete="email" required />
    </div>

    <div>
      <div class="row-between">
        <label for="password" class="l">Palavra-passe</label>
        <router-link to="/reset-password" class="inline-link">Esqueceu-se?</router-link>
      </div>
      <input id="password" v-model="password" type="password" class="field" autocomplete="current-password" required />
    </div>

    <p v-if="error" class="alert error" role="alert">{{ error }}</p>

    <button type="submit" class="btn primary lg block" :disabled="loading">
      {{ loading ? 'A entrar...' : 'Entrar' }}
    </button>
  </form>

  <p class="mt-4 text-center muted">
    Ainda não tem conta?
    <router-link to="/register" class="inline-link">Registe-se</router-link>
  </p>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { getSafeRedirect } from '../utils/validation'

const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const handleLogin = async () => {
  error.value = ''

  if (!email.value || !password.value) {
    error.value = 'Preencha o email e a palavra-passe.'
    return
  }

  loading.value = true

  try {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value
    })

    if (signInError) {
      const message = signInError.message?.toLowerCase() || ''

      if (message.includes('confirm')) {
        router.push({ name: 'VerifyEmail', query: { email: email.value } })
      } else {
        error.value = 'Email ou palavra-passe inválidos.'
      }

      return
    }

    router.push(getSafeRedirect(route.query.redirect))
  } catch (err) {
    console.error('Erro ao iniciar sessão:', err)
    error.value = 'Não foi possível iniciar sessão. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
