<template>
  <v-list nav>
    <v-list-subheader>Menu</v-list-subheader>
    <v-list-item
      v-for="item in visiveis"
      :key="item.link"
      color="primary"
      :prepend-icon="item.icone"
      :title="item.texto"
      :to="item.link"
    />
  </v-list>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const itens = [
  { texto: 'Loja', icone: 'mdi-store', link: '/' },
  { texto: 'Carrinho', icone: 'mdi-cart', link: '/carrinho' },
  { texto: 'Itens', icone: 'mdi-tshirt-crew', link: '/itens', admin: true },
  { texto: 'Categorias', icone: 'mdi-shape', link: '/categorias', admin: true },
  { texto: 'Usuários', icone: 'mdi-account-group', link: '/usuarios', admin: true },
]
// o painel aparece apenas para o administrador
const visiveis = computed(() => itens.filter(item => !item.admin || auth.isAdmin))
</script>
