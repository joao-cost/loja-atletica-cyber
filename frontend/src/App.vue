<template>
  <v-app>
    <!-- barra e menu só aparecem para quem está logado -->
    <template v-if="auth.isAuthenticated">
      <v-app-bar class="barra" color="surface">
        <v-app-bar-nav-icon aria-label="Abrir menu" @click="drawer = !drawer" />
        <v-app-bar-title>
          <div class="d-flex align-center ga-2">
            <img alt="" height="40" src="/cyber/cabeca.webp">
            <span class="font-weight-bold text-truncate">Atlética Cyber</span>
          </div>
        </v-app-bar-title>
        <span class="d-none d-sm-inline mr-3">
          <v-icon icon="mdi-account-circle" start />{{ auth.usuario?.nome }}
        </span>
        <v-btn aria-label="Ver carrinho" class="mr-1" icon to="/carrinho">
          <v-badge color="secondary" :content="carrinho.quantidadeTotal" :model-value="carrinho.quantidadeTotal > 0">
            <v-icon icon="mdi-cart" />
          </v-badge>
        </v-btn>
        <v-btn prepend-icon="mdi-logout" @click="sair">Sair</v-btn>
      </v-app-bar>

      <v-navigation-drawer v-model="drawer">
        <MenuList />
      </v-navigation-drawer>
    </template>

    <v-main>
      <v-container>
        <router-view />
      </v-container>
    </v-main>

    <AppSnackbar />
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppSnackbar from '@/components/AppSnackbar.vue'
import MenuList from '@/components/MenuList.vue'
import { useAuthStore } from '@/stores/auth'
import { useCarrinhoStore } from '@/stores/carrinho'

const auth = useAuthStore()
const carrinho = useCarrinhoStore()
const router = useRouter()
const drawer = ref(null) // null: o Vuetify abre no computador e fecha no celular

const sair = () => {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.barra {
  border-bottom: 2px solid rgb(var(--v-theme-secondary)) !important;
}
</style>
