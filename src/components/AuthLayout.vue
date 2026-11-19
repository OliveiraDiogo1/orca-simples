<template>
  <div class="auth">
    <header class="auth-head">
      <router-link to="/" aria-label="EstiMates - Página inicial">
        <BrandLogo />
      </router-link>
      <button type="button" class="btn icon quiet" :aria-label="isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'" @click="toggleDark">
        <AppIcon :name="isDark ? 'sun' : 'moon'" />
      </button>
    </header>
    <main class="auth-main">
      <div class="auth-card box">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup>
import AppIcon from './AppIcon.vue'
import BrandLogo from './BrandLogo.vue'
import { useDarkMode } from '../composables/useDarkMode'

const { isDark, toggleDark } = useDarkMode()
</script>
