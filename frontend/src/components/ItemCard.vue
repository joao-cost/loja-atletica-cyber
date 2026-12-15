<template>
  <v-card class="h-100 d-flex flex-column" :subtitle="item.categoriaNome" :title="item.nome">
    <v-img v-if="item.imagem" :alt="item.nome" class="flex-grow-0 bg-white" height="200" :src="item.imagem" />
    <div v-else class="d-flex align-center justify-center bg-background" style="height: 200px">
      <v-icon class="text-disabled" icon="mdi-image-off-outline" size="48" />
    </div>
    <v-card-text class="flex-grow-1">
      <p class="mb-3">{{ item.descricao }}</p>
      <div class="text-headline-small text-secondary">{{ formatarMoeda(item.preco) }}</div>
      <div class="text-medium-emphasis mt-2">
        <v-icon icon="mdi-map-marker" size="small" start />Retirar em: {{ item.localRetirada }}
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
const formatarMoeda = valor => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

defineProps({
  item: { type: Object, required: true },
})
const emit = defineEmits(['adicionar'])
</script>
