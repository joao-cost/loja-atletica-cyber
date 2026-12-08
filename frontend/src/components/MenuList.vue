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
  { texto: 'Início', icone: 'mdi-home', link: '/' },
  { texto: 'Categorias', icone: 'mdi-shape', link: '/categorias' },
]
</script>
