<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center py-12">
    <div class="w-full max-w-md">
      <!-- Logo/Title -->
      <div class="text-center mb-8">
          <div class="flex items-center gap-3 justify-center mb-4">
            <img src="/images/logo_app.png" alt="EstiMates" class="h-12" />
            <span class="text-2xl font-bold text-blue-600 dark:text-blue-400">EstiMates</span>
          </div>
        <p class="text-gray-600 dark:text-gray-400 mt-2">Faça Login na sua Conta</p>
      </div>

      <!-- Form -->
      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-lg dark:shadow-slate-900/30 p-8 border border-transparent dark:border-slate-700/50">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email
            </label>
            <input
              v-model="email"
              type="email"
              placeholder="seu.email@example.com"
              class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              required
            />
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Palavra-passe
            </label>
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              required
            />
          </div>

          <!-- Error Message -->
          <div v-if="error" class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
            {{ error }}
          </div>

          <!-- Forgot Password -->
          <div class="text-right">
            <router-link to="/reset-password" class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
              Esqueci-me da palavra-passe
            </router-link>
          </div>

          <!-- Loading -->
          <div v-if="loading" class="text-center text-blue-600 dark:text-blue-400">
            <p>Entrando...</p>
          </div>

          <!-- Submit Button -->
          <button
            v-else
            type="submit"
            class="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Entrar
          </button>
        </form>

        <!-- Register Link -->
        <p class="text-center text-gray-600 dark:text-gray-400 mt-6">
          Ainda não tem conta?
          <router-link to="/register" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold">
            Registe-se aqui
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const router = useRouter()

const handleLogin = async () => {
  error.value = ''
  loading.value = true

  try {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value
    })

    if (signInError) {
      const msg = signInError.message?.toLowerCase() || ''
      if (msg.includes('confirm') || msg.includes('not confirmed')) {
        error.value = 'Email ainda não verificado. Introduza o código enviado.'
        router.push({ name: 'VerifyEmail', query: { email: email.value } })
      } else {
        error.value = 'Email ou palavra-passe inválidos'
      }
      return
    }

    router.push('/dashboard')
  } catch (err) {
    error.value = 'Erro ao fazer login. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
