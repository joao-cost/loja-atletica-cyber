<template>
  <v-card :title="usuario ? 'Editar usuário' : 'Novo usuário'">
    <v-card-text>
      <v-form @submit.prevent="enviar">
        <v-text-field v-model="nome" class="mb-2" :error-messages="errors.nome" label="Nome" maxlength="100" />
        <v-text-field v-model="email" autocomplete="off" class="mb-2" :error-messages="errors.email" label="E-mail" maxlength="150" type="email" />
        <v-select v-model="cargo" class="mb-2" :error-messages="errors.cargo" :items="cargos" label="Cargo" />
        <v-text-field
          v-model="senha"
          autocomplete="new-password"
          :error-messages="errors.senha"
          :hint="usuario ? 'Deixe em branco para manter a atual' : ''"
          label="Senha"
          maxlength="72"
          persistent-hint
          type="password"
        />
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
  usuario: { type: Object, default: null }, // null = cadastro
  salvando: Boolean,
})
const emit = defineEmits(['salvar', 'cancelar'])

const cargos = [
  { title: 'Cliente', value: 'cliente' },
  { title: 'Administrador', value: 'admin' },
]

const { handleSubmit, errors } = useForm({
  initialValues: props.usuario ? { ...props.usuario, senha: '' } : { nome: '', email: '', cargo: 'cliente', senha: '' },
  validationSchema: {
    nome: valor => valor?.trim().length >= 3 || 'Informe um nome com pelo menos 3 caracteres',
    email: valor => /^\S+@\S+\.\S+$/.test(valor) || 'Informe um e-mail válido',
    cargo: valor => !!valor || 'Selecione o cargo',
    senha: valor => (props.usuario && !valor) || valor?.length >= 6 || 'A senha deve ter pelo menos 6 caracteres',
  },
})

const { value: nome } = useField('nome')
const { value: email } = useField('email')
const { value: cargo } = useField('cargo')
const { value: senha } = useField('senha')

// só é chamado quando todos os campos são válidos
const enviar = handleSubmit(valores => {
  emit('salvar', {
    nome: valores.nome.trim(),
    email: valores.email.trim(),
    cargo: valores.cargo,
    senha: valores.senha,
  })
})
</script>
