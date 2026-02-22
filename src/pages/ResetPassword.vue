<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center py-12 px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="flex items-center gap-3 justify-center mb-4">
          <img src="/images/logo_app.png" alt="EstiMates" class="h-12" />
          <span class="text-2xl font-bold text-blue-600 dark:text-blue-400">EstiMates</span>
        </div>
        <p class="text-gray-600 dark:text-gray-400">Recuperar Palavra-passe</p>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-lg shadow-lg dark:shadow-slate-900/30 p-8 space-y-5 border border-transparent dark:border-slate-700/50">
        <p class="text-sm text-gray-700 dark:text-gray-300">
          Introduza o seu email e enviaremos um link para redefinir a palavra-passe.
        </p>

        <form @submit.prevent="handleReset" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input
              v-model="email"
              type="email"
              placeholder="seu.email@example.com"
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
            {{ loading ? 'A enviar...' : 'Enviar Link' }}
          </button>
        </form>

        <div class="text-center text-sm text-gray-600 dark:text-gray-400">
          <router-link to="/login" class="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold">
            Voltar ao login
          </router-link>
        </div>
      </div>
    </div>
  </div>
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
  loading.value = true

  try {
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.value, {
      redirectTo: `${window.location.origin}/update-password`
    })

    if (resetError) {
      error.value = resetError.message || 'Erro ao enviar email de recuperação'
      return
    }

    success.value = 'Email enviado! Verifique a sua caixa de entrada para redefinir a palavra-passe.'
  } catch (err) {
    error.value = 'Erro ao enviar. Tente novamente.'
  } finally {
    loading.value = false
  }
}
</script>
