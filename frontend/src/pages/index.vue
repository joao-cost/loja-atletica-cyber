<template>
  <h1 class="text-headline-medium mb-1">Vitrine</h1>
  <p class="mb-6 text-medium-emphasis">Itens da atlética disponíveis para venda.</p>

  <v-progress-linear v-if="carregando" class="mb-4" indeterminate />
  <v-alert v-else-if="itens.length === 0" text="Nenhum item disponível no momento." type="info" variant="tonal" />

  <v-row>
    <v-col v-for="item in itens" :key="item.id" cols="12" sm="6" md="4">
      <v-card class="h-100 d-flex flex-column" :subtitle="item.categoriaNome" :title="item.nome">
        <v-card-text class="flex-grow-1">
          <p class="mb-3">{{ item.descricao }}</p>
          <div class="text-headline-small text-secondary">{{ formatarMoeda(item.preco) }}</div>
          <div class="text-medium-emphasis mt-2">
            <v-icon icon="mdi-map-marker" size="small" start />{{ item.localRetirada }}
          </div>
        </v-card-text>
        <v-card-actions>
          <v-chip :color="item.estoque > 0 ? 'success' : 'warning'" size="small">
            {{ item.estoque > 0 ? `${item.estoque} em estoque` : 'Esgotado' }}
          </v-chip>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from '@/services/api'
import { useNotificacaoStore } from '@/stores/notificacao'
import { formatarMoeda } from '@/utils/formatar'

const notificacao = useNotificacaoStore()
const itens = ref([])
const carregando = ref(true)

onMounted(async () => {
  try {
    itens.value = await api.get('/itens?disponivel=true')
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    carregando.value = false
  }
})
</script>
