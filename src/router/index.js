import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../lib/supabase'

const appRoute = (path, name, title, component) => ({
  path,
  name,
  component,
  meta: { requiresAuth: true, layout: 'app', title }
})

const authRoute = (path, name, title, component, guestOnly = false) => ({
  path,
  name,
  component,
  meta: { requiresAuth: false, layout: 'auth', guestOnly, title }
})

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../pages/Home.vue'),
    meta: { requiresAuth: false, guestOnly: true, title: 'Gestor de orçamentos' }
  },
  authRoute('/login', 'Login', 'Entrar', () => import('../pages/Login.vue'), true),
  authRoute('/register', 'Register', 'Criar conta', () => import('../pages/Register.vue'), true),
  authRoute('/reset-password', 'ResetPassword', 'Recuperar palavra-passe', () => import('../pages/ResetPassword.vue')),
  authRoute('/update-password', 'UpdatePassword', 'Nova palavra-passe', () => import('../pages/UpdatePassword.vue')),
  authRoute('/verificar-email', 'VerifyEmail', 'Confirmar email', () => import('../pages/VerifyEmail.vue')),
  appRoute('/dashboard', 'Dashboard', 'Painel', () => import('../pages/Dashboard.vue')),
  appRoute('/orcamentos', 'Orcamentos', 'Orçamentos', () => import('../pages/Orcamentos.vue')),
  appRoute('/orcamento/novo', 'NovoOrcamento', 'Novo orçamento', () => import('../pages/OrcamentoEditor.vue')),
  appRoute('/orcamento/editar/:id', 'EditarOrcamento', 'Editar orçamento', () => import('../pages/OrcamentoEditor.vue')),
  appRoute('/orcamento/:id', 'VerOrcamento', 'Orçamento', () => import('../pages/VerOrcamento.vue')),
  appRoute('/clientes', 'Clientes', 'Clientes', () => import('../pages/Clientes.vue')),
  appRoute('/clientes/:id', 'ClienteDetalhe', 'Cliente', () => import('../pages/ClienteDetalhe.vue')),
  appRoute('/perfil', 'Perfil', 'Perfil e empresa', () => import('../pages/Perfil.vue')),
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (_to, _from, savedPosition) => savedPosition || { top: 0 }
})

router.beforeEach(async (to) => {
  const { data: { session } } = await supabase.auth.getSession()
  const user = session?.user ?? null

  if (to.meta.requiresAuth) {
    if (!user) {
      return { name: 'Login', query: { redirect: to.fullPath } }
    }

    if (!user.email_confirmed_at) {
      await supabase.auth.signOut()
      return { name: 'VerifyEmail', query: { email: user.email } }
    }

    return true
  }

  if (to.meta.guestOnly && user?.email_confirmed_at) {
    return { name: 'Dashboard' }
  }

  return true
})

router.afterEach((to) => {
  document.title = `${to.meta.title} - EstiMates`
})

export default router
