import { createPinia } from 'pinia'
import router from '@/router'
import vuetify from './vuetify'

export function registerPlugins (app) {
  app.use(vuetify)
  app.use(createPinia()) // o Pinia precisa vir antes do router (o guard usa a store)
  app.use(router)
}
