<template>
  <v-card :title="categoria ? 'Editar categoria' : 'Nova categoria'">
    <v-card-text>
      <v-form @submit.prevent="enviar">
        <v-text-field v-model="nome" class="mb-2" :error-messages="errors.nome" label="Nome" maxlength="60" />
        <v-textarea v-model="descricao" counter :error-messages="errors.descricao" label="Descrição" maxlength="200" rows="2" />
        <!-- permite salvar com a tecla Enter -->
        <button hidden type="submit" />
      </v-form>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn text="Cancelar" variant="text" @click="emit('cancelar')" />
      <v-btn color="primary" :loading="salvando" text="Salvar" variant="flat" @click="enviar" />
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { useField, useForm } from 'vee-validate'

const props = defineProps({
  categoria: { type: Object, default: null }, // null = cadastro
  salvando: Boolean,
})
const emit = defineEmits(['salvar', 'cancelar'])

const { handleSubmit, errors } = useForm({
  initialValues: props.categoria ? { ...props.categoria } : { nome: '', descricao: '' },
  validationSchema: {
    nome: valor => valor?.trim().length >= 3 || 'Informe um nome com pelo menos 3 caracteres',
    descricao: valor => !!valor?.trim() || 'Informe a descrição',
  },
})

const { value: nome } = useField('nome')
const { value: descricao } = useField('descricao')

// só é chamado quando todos os campos são válidos
const enviar = handleSubmit(valores => {
  emit('salvar', { nome: valores.nome.trim(), descricao: valores.descricao.trim() })
})
</script>
