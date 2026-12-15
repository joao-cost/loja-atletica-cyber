<template>
  <v-dialog max-width="420" :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)">
    <v-card :title="titulo">
      <v-card-text>{{ mensagem }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn text="Cancelar" variant="text" @click="emit('update:modelValue', false)" />
        <v-btn :color="cor" :loading="carregando" :text="botao" variant="flat" @click="emit('confirmar')" />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  modelValue: Boolean,
  titulo: { type: String, default: 'Confirmar exclusão' },
  mensagem: { type: String, required: true },
  botao: { type: String, default: 'Excluir' },
  cor: { type: String, default: 'error' },
  carregando: Boolean,
})
const emit = defineEmits(['update:modelValue', 'confirmar'])
</script>
