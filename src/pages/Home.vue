<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
    <!-- Navbar -->
    <nav class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div class="flex items-center">
          <img src="/images/logo_app.png" alt="EstiMates" class="h-10" />
          <span class="text-xl font-bold text-blue-600">EstiMates</span>
        </div>
        <div class="flex gap-4">
          <router-link to="/login" class="px-4 py-2 text-gray-700 hover:text-blue-600">
            Login
          </router-link>
          <router-link to="/register" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Registe-se
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Hero Section -->
    <div class="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div class="text-center">
        <h2 class="text-5xl font-bold text-gray-900 mb-6">
          Crie Orçamentos de Forma Simples e Rápida
        </h2>
        <p class="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          A aplicação intuitiva que permite ao seu negócio gerenciar orçamentos com apenas alguns cliques.
        </p>
        <router-link
          to="/register"
          class="inline-block px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          Começar Agora
        </router-link>
      </div>

      <!-- Features Preview -->
      <div class="mt-20 grid md:grid-cols-3 gap-8">
        <div class="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition">
          <div class="text-4xl mb-4">📝</div>
          <h3 class="text-xl font-semibold text-gray-900 mb-3">Crie Orçamentos</h3>
          <p class="text-gray-600">Crie e customize orçamentos profissionais em poucos segundos.</p>
        </div>

        <div class="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition">
          <div class="text-4xl mb-4">💾</div>
          <h3 class="text-xl font-semibold text-gray-900 mb-3">Armazene em Cloud</h3>
          <p class="text-gray-600">Todos os seus orçamentos guardados em Cloud, acessíveis em qualquer lugar.</p>
        </div>

        <div class="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition">
          <div class="text-4xl mb-4">🏢</div>
          <h3 class="text-xl font-semibold text-gray-900 mb-3">O Seu Logo</h3>
          <p class="text-gray-600">Adicione o logo da sua empresa aos orçamentos automaticamente.</p>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer class="bg-gray-800 text-white py-8 mt-auto">
      <div class="max-w-7xl mx-auto px-4 text-center">
        <p>&copy; 2025 Diogo Oliveira. Todos os direitos reservados.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()

onMounted(async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    router.push('/dashboard')
  }
})
</script>
