import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...routes,
    { path: '/:caminho(.*)*', redirect: '/' }, // endereço inexistente volta ao início
  ],
})

export default router
