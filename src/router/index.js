import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../lib/supabase'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../pages/Home.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../pages/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../pages/Register.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('../pages/ResetPassword.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/update-password',
    name: 'UpdatePassword',
    component: () => import('../pages/UpdatePassword.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../pages/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orcamentos',
    name: 'Orcamentos',
    component: () => import('../pages/Orcamentos.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orcamento/novo',
    name: 'NovoOrcamento',
    component: () => import('../pages/NovoOrcamento.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orcamento/editar/:id',
    name: 'EditarOrcamento',
    component: () => import('../pages/EditarOrcamento.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orcamento/:id',
    name: 'VerOrcamento',
    component: () => import('../pages/VerOrcamento.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/perfil',
    name: 'Perfil',
    component: () => import('../pages/Perfil.vue'),
    meta: { requiresAuth: true }
  }
  ,
  {
    path: '/clientes',
    name: 'Clientes',
    component: () => import('../pages/Clientes.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/verificar-email',
    name: 'VerifyEmail',
    component: () => import('../pages/VerifyEmail.vue'),
    meta: { requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guard para proteger rotas
router.beforeEach(async (to, from, next) => {
  // Permitir acesso às páginas de recuperação de password sem verificações
  if (to.path === '/update-password' || to.path === '/reset-password') {
    next()
    return
  }

  const { data: { user } } = await supabase.auth.getUser()
  
  if (to.meta.requiresAuth && !user) {
    next('/login')
  } else if (user && !user.email_confirmed_at && to.meta.requiresAuth) {
    await supabase.auth.signOut()
    next({ name: 'VerifyEmail', query: { email: user.email } })
  } else if (!to.meta.requiresAuth && user && user.email_confirmed_at && (to.path === '/login' || to.path === '/register')) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
