<template>
  <v-card class="banner mb-4" rounded="lg">
    <div class="d-flex align-center justify-space-between ga-4 px-6 py-4">
      <div>
        <h1 class="d-flex mb-2">
          <img alt="Atlética Cyber - UNEMAT Sinop" class="logotipo" src="/cyber/logotipo.webp">
        </h1>
        <p class="text-body-large">Itens da atlética disponíveis para venda.</p>
      </div>
      <img alt="" class="d-none d-sm-block" height="200" src="/cyber/gorila.webp">
    </div>
  </v-card>

  <v-form class="mb-4" @submit.prevent="carregar">
    <v-row>
      <v-col cols="12" sm="6">
        <v-text-field v-model="nome" clearable hide-details label="Buscar item" prepend-inner-icon="mdi-magnify" @click:clear="nome = ''; carregar()" />
      </v-col>
      <v-col cols="12" sm="6">
        <v-select v-model="categoriaId" clearable hide-details item-title="nome" item-value="id" :items="categorias" label="Categoria" @update:model-value="carregar" />
      </v-col>
    </v-row>
  </v-form>

  <v-progress-linear v-if="carregando" class="mb-4" indeterminate />
  <v-alert v-else-if="itens.length === 0" text="Nenhum item encontrado." type="info" variant="tonal" />

  <v-row>
    <v-col v-for="item in itens" :key="item.id" cols="12" sm="6" md="4">
      <ItemCard :item="item" @adicionar="adicionar" />
    </v-col>
  </v-row>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import ItemCard from '@/components/ItemCard.vue'
import { useAuthStore } from '@/stores/auth'
import { useCarrinhoStore } from '@/stores/carrinho'
import { useNotificacaoStore } from '@/stores/notificacao'

const auth = useAuthStore()
const carrinho = useCarrinhoStore()
const notificacao = useNotificacaoStore()
const itens = ref([])
const categorias = ref([])
const nome = ref('')
const categoriaId = ref(null)
const carregando = ref(true)

const carregar = async () => {
  const query = new URLSearchParams({ disponivel: 'true' })
  if (nome.value) query.set('nome', nome.value)
  if (categoriaId.value) query.set('categoriaId', categoriaId.value)

  carregando.value = true
  try {
    itens.value = await auth.requisitar(`/itens?${query}`)
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    carregando.value = false
  }
}

const adicionar = item => {
  if (carrinho.adicionar(item)) {
    notificacao.sucesso(`${item.nome} adicionado ao carrinho`)
  } else {
    notificacao.erro('Você já colocou todo o estoque no carrinho')
  }
}

onMounted(async () => {
  carregar()
  try {
    categorias.value = await auth.requisitar('/categorias')
  } catch (error) {
    notificacao.erro(error.message)
  }
})
</script>

<style scoped>
.banner {
  background: linear-gradient(120deg, #05060a 40%, #0d4f73);
}

.logotipo {
  width: 100%;
  max-width: 320px;
}
</style>
