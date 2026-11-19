import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'

const NAME_STORAGE_KEY = 'userName'

const currentUser = ref(null)
const userProfile = ref(null)
const userName = ref(null)
const isLoading = ref(false)
let pendingLoad = null

const readStoredName = () => {
  try {
    return localStorage.getItem(NAME_STORAGE_KEY)
  } catch {
    return null
  }
}

const storeName = (name) => {
  try {
    if (name) {
      localStorage.setItem(NAME_STORAGE_KEY, name)
    } else {
      localStorage.removeItem(NAME_STORAGE_KEY)
    }
  } catch {
    // nome não persistido
  }
}

const clearUser = () => {
  currentUser.value = null
  userProfile.value = null
  userName.value = null
  storeName(null)
}

const updateUserName = (name) => {
  userName.value = name || null
  storeName(name)
}

userName.value = readStoredName()

supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') {
    clearUser()
  }
})

const fetchUserProfile = async () => {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    clearUser()
    return { user: null, profile: null, userName: null }
  }

  currentUser.value = user

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  userProfile.value = profile
  updateUserName(profile?.full_name)

  return { user, profile, userName: userName.value }
}

const loadUserProfile = async (forceReload = false) => {
  if (!forceReload && currentUser.value && userProfile.value) {
    return { user: currentUser.value, profile: userProfile.value, userName: userName.value }
  }

  if (pendingLoad) {
    return pendingLoad
  }

  isLoading.value = true
  pendingLoad = fetchUserProfile()
    .catch((err) => {
      console.error('Erro ao carregar perfil:', err)
      return { user: currentUser.value, profile: userProfile.value, userName: userName.value }
    })
    .finally(() => {
      isLoading.value = false
      pendingLoad = null
    })

  return pendingLoad
}

export const useUser = () => {
  return {
    currentUser: computed(() => currentUser.value),
    userProfile: computed(() => userProfile.value),
    userName: computed(() => userName.value),
    displayName: computed(() => userName.value || 'Utilizador'),
    isLoading: computed(() => isLoading.value),
    loadUserProfile,
    updateUserName,
    clearUser
  }
}
