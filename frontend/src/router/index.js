import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...routes,
    { path: '/:caminho(.*)*', redirect: '/' }, // endereço inexistente volta ao início
  ],
})

const publicas = ['/login', '/cadastro']
const somenteAdmin = ['/itens', '/categorias', '/usuarios']

// Proteção de rotas: só o login e o cadastro são públicos
router.beforeEach(to => {
  const auth = useAuthStore()

  // token vencido encerra a sessão
  if (auth.isAuthenticated && auth.tokenExpirado()) {
    auth.logout()
  }

  if (!publicas.includes(to.path) && !auth.isAuthenticated) {
    return '/login'
  }
  if (publicas.includes(to.path) && auth.isAuthenticated) {
    return '/'
  }
  if (somenteAdmin.includes(to.path) && !auth.isAdmin) {
    return '/'
  }
})

export default router
