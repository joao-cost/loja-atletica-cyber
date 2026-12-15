<template>
  <v-list nav>
    <v-list-subheader>Menu</v-list-subheader>
    <v-list-item
      v-for="item in itens"
      :key="item.link"
      color="primary"
      :prepend-icon="item.icone"
      :title="item.texto"
      :to="item.link"
    />
  </v-list>
</template>

<script setup>
const itens = [
  { texto: 'Loja', icone: 'mdi-store', link: '/' },
  { texto: 'Carrinho', icone: 'mdi-cart', link: '/carrinho' },
  { texto: 'Itens', icone: 'mdi-tshirt-crew', link: '/itens' },
  { texto: 'Categorias', icone: 'mdi-shape', link: '/categorias' },
]
</script>
