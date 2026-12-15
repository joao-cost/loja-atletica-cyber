<template>
  <h1 class="text-headline-medium mb-4">Carrinho</h1>

  <v-progress-linear v-if="carregando" class="mb-4" indeterminate />

  <v-alert v-if="carrinho.itens.length === 0" type="info" variant="tonal">
    Seu carrinho está vazio. <router-link to="/">Ver a loja</router-link>
  </v-alert>

  <v-card v-else>
    <v-list lines="two">
      <v-list-item
        v-for="item in carrinho.itens"
        :key="item.id"
        class="py-3"
        :subtitle="`${formatarMoeda(item.preco)} cada`"
        :title="item.nome"
      >
        <div class="d-flex flex-wrap align-center ga-2 mt-2">
          <v-btn aria-label="Diminuir" :disabled="item.quantidade <= 1" icon="mdi-minus" size="x-small" variant="tonal" @click="carrinho.alterarQuantidade(item.id, item.quantidade - 1)" />
          <span class="quantidade">{{ item.quantidade }}</span>
          <v-btn aria-label="Aumentar" :disabled="item.quantidade >= item.estoque" icon="mdi-plus" size="x-small" variant="tonal" @click="carrinho.alterarQuantidade(item.id, item.quantidade + 1)" />
          <v-spacer />
          <strong>{{ formatarMoeda(item.preco * item.quantidade) }}</strong>
          <v-btn aria-label="Remover" color="error" icon="mdi-delete" size="small" variant="text" @click="carrinho.remover(item.id)" />
        </div>
      </v-list-item>
    </v-list>
    <v-divider />
    <v-card-actions class="flex-wrap pa-4 ga-2">
      <v-btn text="Esvaziar" variant="text" @click="confirmacaoAberta = true" />
      <v-spacer />
      <div class="text-headline-small">Total: {{ formatarMoeda(carrinho.valorTotal) }}</div>
    </v-card-actions>
  </v-card>

  <ConfirmDialog v-model="confirmacaoAberta" botao="Esvaziar" mensagem="Deseja tirar todos os itens do carrinho?" titulo="Esvaziar carrinho" @confirmar="esvaziar" />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { useAuthStore } from '@/stores/auth'
import { useCarrinhoStore } from '@/stores/carrinho'
import { useNotificacaoStore } from '@/stores/notificacao'

const formatarMoeda = valor => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const auth = useAuthStore()
const carrinho = useCarrinhoStore()
const notificacao = useNotificacaoStore()
const carregando = ref(false)
const confirmacaoAberta = ref(false)

const esvaziar = () => {
  carrinho.limpar()
  confirmacaoAberta.value = false
}

// confere preços e estoque atuais
onMounted(async () => {
  carregando.value = true
  try {
    carrinho.sincronizar(await auth.requisitar('/itens?disponivel=true'))
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    carregando.value = false
  }
})
</script>

<style scoped>
.quantidade {
  min-width: 2rem;
  text-align: center;
}
</style>
