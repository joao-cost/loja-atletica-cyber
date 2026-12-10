<template>
  <v-card class="h-100 d-flex flex-column" :subtitle="item.categoriaNome" :title="item.nome">
    <v-card-text class="flex-grow-1">
      <p class="mb-3">{{ item.descricao }}</p>
      <div class="text-headline-small text-secondary">{{ formatarMoeda(item.preco) }}</div>
      <div class="text-medium-emphasis mt-2">
        <v-icon icon="mdi-map-marker" size="small" start />{{ item.localRetirada }}
      </div>
    </v-card-text>
    <v-card-actions class="flex-wrap ga-2">
      <v-chip :color="item.estoque > 0 ? 'success' : 'warning'" size="small">
        {{ item.estoque > 0 ? `${item.estoque} em estoque` : 'Esgotado' }}
      </v-chip>
      <v-spacer />
      <v-btn
        color="primary"
        :disabled="item.estoque === 0"
        prepend-icon="mdi-cart-plus"
        text="Adicionar"
        variant="flat"
        @click="emit('adicionar', item)"
      />
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { formatarMoeda } from '@/utils/formatar'

defineProps({
  item: { type: Object, required: true },
})
const emit = defineEmits(['adicionar'])
</script>
