import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'

// Estado global do utilizador
const currentUser = ref(null)
const userProfile = ref(null)
const userName = ref(null) // Nome guardado para reutilização
const isLoading = ref(false)

// Carregar nome do localStorage ao inicializar
const loadStoredName = () => {
  const stored = localStorage.getItem('userName')
  if (stored) {
    userName.value = stored
  }
}

// Carregar nome guardado ao inicializar
loadStoredName()

export const useUser = () => {
  const loadUserProfile = async (forceReload = false) => {
    // Se já está a carregar, retornar valores atuais
    if (isLoading.value && !forceReload) {
      return { user: currentUser.value, profile: userProfile.value, userName: userName.value }
    }

    // Se já temos o perfil carregado e não é para forçar reload, retornar
    if (!forceReload && currentUser.value && userProfile.value && userName.value) {
      const { data: { user } } = await supabase.auth.getUser()
      if (user && user.id === currentUser.value.id) {
        return { user: currentUser.value, profile: userProfile.value, userName: userName.value }
      }
    }

    isLoading.value = true

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        currentUser.value = null
        userProfile.value = null
        userName.value = null
        localStorage.removeItem('userName')
        return { user: null, profile: null, userName: null }
      }

      currentUser.value = user

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      userProfile.value = profile

      // Guardar o nome se existir
      if (profile?.full_name) {
        userName.value = profile.full_name
        localStorage.setItem('userName', profile.full_name)
      } else {
        userName.value = null
        localStorage.removeItem('userName')
      }

      return { user, profile, userName: userName.value }
    } catch (err) {
      console.error('Erro ao carregar perfil:', err)
      return { user: currentUser.value, profile: userProfile.value, userName: userName.value }
    } finally {
      isLoading.value = false
    }
  }

  const updateUserName = (name) => {
    userName.value = name
    if (name) {
      localStorage.setItem('userName', name)
    } else {
      localStorage.removeItem('userName')
    }
  }

  const clearUser = () => {
    currentUser.value = null
    userProfile.value = null
    userName.value = null
    localStorage.removeItem('userName')
  }

  const displayName = computed(() => {
    return userName.value || 'Utilizador'
  })

  return {
    currentUser: computed(() => currentUser.value),
    userProfile: computed(() => userProfile.value),
    userName: computed(() => userName.value),
    displayName,
    isLoading: computed(() => isLoading.value),
    loadUserProfile,
    updateUserName,
    clearUser
  }
}
