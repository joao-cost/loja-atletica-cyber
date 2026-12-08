<template>
  <v-app>
    <!-- barra e menu só aparecem para quem está logado -->
    <template v-if="auth.isAuthenticated">
      <v-app-bar color="primary">
        <v-app-bar-nav-icon aria-label="Abrir menu" @click="drawer = !drawer" />
        <v-app-bar-title>Atlética Cyber</v-app-bar-title>
        <span class="d-none d-sm-inline mr-3">
          <v-icon icon="mdi-account-circle" start />{{ auth.usuario?.nome }}
        </span>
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

const auth = useAuthStore()
const router = useRouter()
const drawer = ref(null) // null: o Vuetify abre no computador e fecha no celular

const sair = () => {
  auth.logout()
  router.push('/login')
}
</script>
