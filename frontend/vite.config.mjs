import { fileURLToPath, URL } from 'node:url'
import Vue from '@vitejs/plugin-vue'
import Fonts from 'unplugin-fonts/vite'
import { defineConfig } from 'vite'
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import VueRouter from 'vue-router/vite'

export default defineConfig({
  plugins: [
    // cria as rotas a partir dos arquivos de src/pages
    VueRouter({ dts: false }),
    Vue({ template: { transformAssetUrls } }),
    Vuetify({ autoImport: true }),
    Fonts({
      fontsource: {
        families: [{ name: 'Roboto', weights: [300, 400, 500, 700], styles: ['normal'] }],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('src', import.meta.url)) },
  },
  // evita que o Vite recarregue a página no primeiro acesso a cada tela
  optimizeDeps: { exclude: ['vuetify'], include: ['vee-validate'] },
  server: { port: 3000 },
})
