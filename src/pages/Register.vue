<template>
  <h1>Criar conta</h1>
  <p class="lead">Comece a criar orçamentos em poucos minutos.</p>

  <form class="auth-form" novalidate @submit.prevent="handleRegister">
    <div>
      <label for="full-name" class="l">Nome completo</label>
      <input id="full-name" v-model.trim="fullName" v-tidy:name class="field" placeholder="João Silva" autocomplete="name" required />
    </div>
    <div>
      <label for="company" class="l">Nome da empresa</label>
      <input id="company" v-model.trim="companyName" v-tidy:name class="field" placeholder="Silva Construções, Lda." autocomplete="organization" required />
    </div>
    <div>
      <label for="email" class="l">Email</label>
      <input id="email" v-model.trim="email" type="email" class="field" placeholder="nome@empresa.pt" autocomplete="email" required />
    </div>
    <div>
      <label for="password" class="l">Palavra-passe</label>
      <input id="password" v-model="password" type="password" class="field" autocomplete="new-password" required />
      <p class="help">Mínimo de {{ MIN_PASSWORD_LENGTH }} caracteres.</p>
    </div>
    <div>
      <label for="confirm-password" class="l">Confirmar palavra-passe</label>
      <input id="confirm-password" v-model="confirmPassword" type="password" class="field" autocomplete="new-password" required />
    </div>

    <p v-if="error" class="alert error" role="alert">{{ error }}</p>

    <button type="submit" class="btn primary lg block" :disabled="loading">
      {{ loading ? 'A criar conta...' : 'Criar conta' }}
    </button>
  </form>

  <p class="mt-4 text-center muted">
    Já tem conta?
    <router-link to="/login" class="inline-link">Entrar</router-link>
  </p>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { MIN_PASSWORD_LENGTH, validatePassword } from '../utils/validation'

const router = useRouter()

const fullName = ref('')
const email = ref('')
const companyName = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const loading = ref(false)

const handleRegister = async () => {
  if (!fullName.value || !companyName.value || !email.value) {
    error.value = 'Preencha todos os campos.'
    return
  }

  error.value = validatePassword(password.value, confirmPassword.value)

  if (error.value) {
    return
  }

  loading.value = true

  try {
    const { error: signUpError } = await supabase.auth.signUp({
      email: email.value,
      password: password.value,
      options: {
        data: {
          full_name: fullName.value,
          company_name: companyName.value
        }
      }
    })

    if (signUpError) {
      error.value = signUpError.message || 'Não foi possível criar a conta.'
      return
    }

    router.push({ name: 'VerifyEmail', query: { email: email.value } })
  } catch (err) {
    console.error('Erro ao registar:', err)
    error.value = 'Não foi possível criar a conta. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
