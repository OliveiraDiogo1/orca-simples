<template>
  <nav class="bg-white dark:bg-slate-800 shadow-sm dark:shadow-slate-900/30 sticky top-0 z-50 border-b border-transparent dark:border-slate-700/50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-14 sm:h-16">
        <!-- Left: Logo + Desktop Nav -->
        <div class="flex items-center min-w-0">
          <!-- Logo -->
          <router-link to="/dashboard" class="flex items-center gap-2 flex-shrink-0">
            <img src="/images/logo_app.png" alt="EstiMates" class="h-8 sm:h-10" />
            <span class="text-lg sm:text-xl font-bold text-blue-600 dark:text-blue-400">EstiMates</span>
          </router-link>

          <!-- Desktop Navigation -->
          <div class="hidden md:flex items-center ml-8 lg:ml-10 gap-6">
            <router-link
              to="/orcamentos"
              :class="activePage === 'orcamentos' ? 'text-blue-600 dark:text-blue-400 font-semibold' : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium'"
            >
              Orçamentos
            </router-link>
            <router-link
              to="/clientes"
              :class="activePage === 'clientes' ? 'text-blue-600 dark:text-blue-400 font-semibold' : 'text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium'"
            >
              Clientes
            </router-link>
          </div>
        </div>

        <!-- Right: User Menu -->
        <div v-if="currentUser" class="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <!-- Dark Mode Toggle -->
          <button
            @click="toggleDark()"
            class="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
            :title="isDark ? 'Modo Claro' : 'Modo Escuro'"
          >
            <!-- Sun icon (shown in dark mode) -->
            <svg v-if="isDark" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <!-- Moon icon (shown in light mode) -->
            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>

          <!-- Mobile hamburger -->
          <button
            @click="showMobileMenu = !showMobileMenu"
            class="md:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
            aria-label="Menu"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path v-if="!showMobileMenu" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- User dropdown -->
          <div class="relative">
            <button
              @click="showDropdown = !showDropdown"
              class="flex items-center gap-1 px-2 sm:px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition"
            >
              <span class="font-medium text-sm sm:text-base truncate max-w-[80px] sm:max-w-[150px]">{{ displayName }}</span>
              <svg :class="['w-4 h-4 transition-transform flex-shrink-0', showDropdown ? 'rotate-180' : '']" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 10l5 5 5-5z"></path>
              </svg>
            </button>
            <div
              v-if="showDropdown"
              class="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg dark:shadow-slate-900/50 border border-gray-200 dark:border-slate-700 z-50"
            >
              <router-link
                to="/perfil"
                @click="showDropdown = false"
                class="block px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-t-lg transition border-b dark:border-slate-700"
              >
                👤 Meu Perfil
              </router-link>
              <button
                @click="showDropdown = false; $emit('settings')"
                class="w-full text-left px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition rounded-b-lg"
              >
                ⚙️ Definições
              </button>
            </div>
          </div>

          <!-- Logout -->
          <button
            @click="$emit('logout')"
            title="Logout"
            class="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition"
          >
            <img src="/images/logout.svg" alt="Logout" class="h-5 w-5 sm:h-6 sm:w-6 dark:invert dark:opacity-80" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Menu -->
    <div v-if="showMobileMenu" class="md:hidden border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
      <div class="px-4 py-3 space-y-1">
        <router-link
          to="/dashboard"
          @click="showMobileMenu = false"
          :class="[
            'block px-3 py-2 rounded-lg text-base font-medium transition',
            activePage === 'dashboard' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
          ]"
        >
          🏠 Dashboard
        </router-link>
        <router-link
          to="/orcamentos"
          @click="showMobileMenu = false"
          :class="[
            'block px-3 py-2 rounded-lg text-base font-medium transition',
            activePage === 'orcamentos' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
          ]"
        >
          📋 Orçamentos
        </router-link>
        <router-link
          to="/clientes"
          @click="showMobileMenu = false"
          :class="[
            'block px-3 py-2 rounded-lg text-base font-medium transition',
            activePage === 'clientes' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
          ]"
        >
          👥 Clientes
        </router-link>
      </div>
    </div>
  </nav>

  <!-- Backdrop to close dropdowns -->
  <div
    v-if="showDropdown || showMobileMenu"
    class="fixed inset-0 z-40"
    @click="showDropdown = false; showMobileMenu = false"
  ></div>
</template>

<script setup>
import { ref } from 'vue'
import { useDarkMode } from '../composables/useDarkMode'

const { isDark, toggleDark } = useDarkMode()

defineProps({
  currentUser: Object,
  displayName: String,
  activePage: {
    type: String,
    default: ''
  }
})

defineEmits(['logout', 'settings'])

const showDropdown = ref(false)
const showMobileMenu = ref(false)
</script>
