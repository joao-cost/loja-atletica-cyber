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

// Proteção de rotas: só o login é público
router.beforeEach(to => {
  const auth = useAuthStore()

  // token vencido encerra a sessão
  if (auth.isAuthenticated && auth.tokenExpirado()) {
    auth.logout()
  }

  if (to.path !== '/login' && !auth.isAuthenticated) {
    return '/login'
  }
  if (to.path === '/login' && auth.isAuthenticated) {
    return '/'
  }
})

export default router
