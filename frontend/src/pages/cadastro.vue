<template>
  <v-card class="mx-auto mt-8 pa-4" max-width="420">
    <img alt="" class="d-block mx-auto mb-2" height="96" src="/cyber/cabeca.webp">
    <v-card-title class="text-center">
      Criar conta
    </v-card-title>
    <v-card-text>
      <v-alert v-if="erro" class="mb-4" :text="erro" type="error" variant="tonal" />
      <v-form @submit.prevent="criar">
        <v-text-field
          v-model="nome"
          autocomplete="name"
          label="Nome"
          maxlength="100"
          :rules="[v => v.trim().length >= 3 || 'Informe um nome com pelo menos 3 caracteres']"
        />
        <v-text-field
          v-model="email"
          autocomplete="username"
          label="E-mail"
          :rules="[v => /^\S+@\S+\.\S+$/.test(v) || 'Informe um e-mail válido']"
          type="email"
        />
        <v-text-field
          v-model="senha"
          autocomplete="new-password"
          label="Senha"
          maxlength="72"
          :rules="[v => v.length >= 6 || 'A senha deve ter pelo menos 6 caracteres']"
          type="password"
        />
        <v-text-field
          v-model="confirmacao"
          autocomplete="new-password"
          label="Confirme a senha"
          :rules="[v => v === senha || 'As senhas não são iguais']"
          type="password"
        />
        <v-btn block class="mt-2" color="primary" :loading="carregando" size="large" text="Cadastrar" type="submit" />
      </v-form>
      <BotaoGoogle @erro="erro = $event" />
      <v-btn block class="mt-3" text="Já tenho conta" to="/login" variant="text" />
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BotaoGoogle from '@/components/BotaoGoogle.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const nome = ref('')
const email = ref('')
const senha = ref('')
const confirmacao = ref('')
const carregando = ref(false)
const erro = ref('')

const criar = async evento => {
  const { valid } = await evento
  if (!valid) return

  carregando.value = true
  erro.value = ''
  try {
    await auth.cadastrar(nome.value.trim(), email.value.trim(), senha.value)
    router.push('/')
  } catch (error) {
    erro.value = error.message
  } finally {
    carregando.value = false
  }
}
</script>
