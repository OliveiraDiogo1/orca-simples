<template>
  <div class="min-h-screen bg-gray-50 dark:bg-slate-900">
    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from './lib/supabase'

const router = useRouter()

onMounted(async () => {
  // Verificar se o utilizador já está autenticado
  const { data: { user } } = await supabase.auth.getUser()
  
  if (user && router.currentRoute.value.path === '/') {
    router.push('/dashboard')
  } else if (!user && router.currentRoute.value.path === '/dashboard') {
    router.push('/login')
  }
})
</script>
