<template>
  <a class="skip" href="#main">Saltar para o conteúdo</a>
  <div class="app">
    <aside id="sidebar" :class="['sidebar', { open: navOpen }]" aria-label="Navegação">
      <div class="ws">
        <span class="ws-mark">{{ initialsOf(workspace) }}</span>
        <div>
          <b>{{ workspace }}</b>
          <small>{{ displayName }}</small>
        </div>
      </div>

      <button class="search-btn" type="button" @click="palette.show()">
        <AppIcon name="search" />
        <span>Procurar</span>
        <kbd>Ctrl K</kbd>
      </button>

      <router-link class="btn primary" to="/orcamento/novo">
        <AppIcon name="plus" />
        Novo orçamento
        <kbd>N</kbd>
      </router-link>

      <nav class="nav" aria-label="Principal">
        <router-link
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :aria-current="isActive(link) ? 'page' : undefined"
        >
          <AppIcon :name="link.icon" />
          {{ link.label }}
          <span v-if="link.count" class="count num" :title="link.countTitle">{{ link.count }}</span>
        </router-link>
      </nav>

      <div class="side-foot">
        <router-link to="/perfil" :aria-current="route.path === '/perfil' ? 'page' : undefined">
          <AppIcon name="user" />
          Perfil e empresa
        </router-link>
        <button type="button" @click="toggleDark">
          <AppIcon :name="isDark ? 'sun' : 'moon'" />
          {{ isDark ? 'Tema claro' : 'Tema escuro' }}
        </button>
        <button type="button" @click="help.show()">
          <AppIcon name="key" />
          Atalhos de teclado
          <kbd>?</kbd>
        </button>
        <button type="button" @click="logout">
          <AppIcon name="logout" />
          Terminar sessão
        </button>
      </div>
    </aside>
    <div :class="['scrim', { on: navOpen }]" @click="navOpen = false"></div>

    <main id="main" tabindex="-1">
      <div class="mobilebar">
        <button class="btn icon quiet" type="button" aria-label="Abrir navegação" aria-controls="sidebar" :aria-expanded="navOpen" @click="navOpen = true">
          <AppIcon name="menu" />
        </button>
        <b>{{ route.meta.title }}</b>
        <button class="btn icon quiet" type="button" aria-label="Procurar" @click="palette.show()">
          <AppIcon name="search" />
        </button>
        <router-link class="btn icon primary" to="/orcamento/novo" aria-label="Novo orçamento">
          <AppIcon name="plus" />
        </router-link>
      </div>
      <div class="wrap">
        <p v-if="loadError" class="alert error mb" role="alert">{{ loadError }}</p>
        <slot />
      </div>
    </main>
  </div>

  <CommandPalette />
  <ShortcutsDialog />
  <ClientFormDialog />
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from './AppIcon.vue'
import ClientFormDialog from './ClientFormDialog.vue'
import CommandPalette from './CommandPalette.vue'
import ShortcutsDialog from './ShortcutsDialog.vue'
import { supabase } from '../lib/supabase'
import { useDarkMode } from '../composables/useDarkMode'
import { useHelp, usePalette } from '../composables/useOverlays'
import { useShortcuts } from '../composables/useShortcuts'
import { useStore } from '../composables/useStore'
import { useUser } from '../composables/useUser'
import { initialsOf } from '../utils/text'

const route = useRoute()
const router = useRouter()
const store = useStore()
const palette = usePalette()
const help = useHelp()
const { isDark, toggleDark } = useDarkMode()
const { userProfile, displayName, loadUserProfile, clearUser } = useUser()
const { loadError, pendingCount, clients } = store

const navOpen = ref(false)

useShortcuts()

const workspace = computed(() => userProfile.value?.company_name || displayName.value)

const links = computed(() => [
  { to: '/dashboard', label: 'Painel', icon: 'home', match: '/dashboard' },
  { to: '/orcamentos', label: 'Orçamentos', icon: 'doc', match: '/orcamento', count: pendingCount.value || '', countTitle: 'Pendentes' },
  { to: '/clientes', label: 'Clientes', icon: 'users', match: '/clientes', count: clients.value.length || '', countTitle: 'Clientes' }
])

const isActive = (link) => route.path.startsWith(link.match)

const logout = async () => {
  await supabase.auth.signOut()
  clearUser()
  router.push('/')
}

watch(() => route.fullPath, () => { navOpen.value = false })

onMounted(() => {
  loadUserProfile()
  store.load()
})
</script>
