<template>
  <v-snackbar v-model="notificacao.visivel" :color="notificacao.cor" :timeout="4000">
    {{ notificacao.mensagem }}
    <template #actions>
      <v-btn text="Fechar" @click="notificacao.visivel = false" />
    </template>
  </v-snackbar>
</template>

<script setup>
import { useNotificacaoStore } from '@/stores/notificacao'

const notificacao = useNotificacaoStore()
</script>
