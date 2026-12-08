<template>
  <v-app>
      <v-app-bar color="primary">
        <v-app-bar-nav-icon aria-label="Abrir menu" @click="drawer = !drawer" />
        <v-app-bar-title>Atlética Cyber</v-app-bar-title>
      </v-app-bar>

      <v-navigation-drawer v-model="drawer">
        <MenuList />
      </v-navigation-drawer>

    <v-main>
      <v-container>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import MenuList from '@/components/MenuList.vue'

const drawer = ref(null) // null: o Vuetify abre no computador e fecha no celular
</script>
