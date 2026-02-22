<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center py-12">
    <div class="w-full max-w-md">
      <!-- Logo/Title -->
      <div class="text-center mb-8">
          <div class="flex items-center gap-3 justify-center mb-4">
            <img src="/images/logo_app.png" alt="EstiMates" class="h-12" />
            <span class="text-2xl font-bold text-blue-600 dark:text-blue-400">EstiMates</span>
          </div>
        <p class="text-gray-600 dark:text-gray-400 mt-2">Crie uma Conta</p>
      </div>

      <!-- Form -->
      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-lg dark:shadow-slate-900/30 p-8 border border-transparent dark:border-slate-700/50">
        <form @submit.prevent="handleRegister" class="space-y-6">
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nome Completo
            </label>
            <input
              v-model="fullName"
              type="text"
              placeholder="João Silva"
              class="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              required
            />
          </div>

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

          <!-- Company Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nome da Empresa
            </label>
            <input
              v-model="companyName"
              type="text"
              placeholder="Sua Empresa Lda."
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
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2">Mínimo 6 caracteres</p>
          </div>

          <!-- Confirm Password -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirme a Palavra-passe
            </label>
            <input
              v-model="confirmPassword"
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

          <!-- Success Message -->
          <div v-if="success" class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg text-sm">
            {{ success }}
          </div>

          <!-- Loading -->
          <div v-if="loading" class="text-center text-blue-600 dark:text-blue-400">
            <p>Registando...</p>
          </div>

          <!-- Submit Button -->
          <button
            v-else
            type="submit"
            class="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Registar
          </button>
        </form>

        <!-- Login Link -->
        <p class="text-center text-gray-600 dark:text-gray-400 mt-6">
          Já tem conta?
          <router-link to="/login" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold">
            Faça login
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

const fullName = ref('')
const email = ref('')
const companyName = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)
const router = useRouter()

const handleRegister = async () => {
  error.value = ''
  success.value = ''

  // Validações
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
    // Registar utilizador (envia email de verificação)
    const { data: { user }, error: signUpError } = await supabase.auth.signUp({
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
      error.value = signUpError.message || 'Erro ao registar'
      return
    }

    // O perfil será criado após a verificação do email, usando os metadados

    success.value = 'Conta criada! Enviámos um código para o seu email. Verifique e introduza-o para ativar a conta.'
    router.push({ name: 'VerifyEmail', query: { email: email.value } })
  } catch (err) {
    error.value = 'Erro ao registar. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
