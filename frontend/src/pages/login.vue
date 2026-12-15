<template>
  <v-row align="center" class="mt-4" justify="center">
    <v-col cols="12" lg="5" md="6" sm="8">
      <v-card class="pa-4">
        <img alt="Escudo da Atlética Cyber" class="d-block mx-auto mb-2" height="180" src="/cyber/escudo.webp">
        <v-card-title class="text-center">Loja Atlética Cyber</v-card-title>
        <v-card-text>
          <v-alert v-if="erro" class="mb-4" :text="erro" type="error" variant="tonal" />
          <v-form @submit.prevent="entrar">
            <v-text-field
              v-model="email"
              autocomplete="username"
              label="E-mail"
              prepend-inner-icon="mdi-email-outline"
              :rules="[v => /^\S+@\S+\.\S+$/.test(v) || 'Informe um e-mail válido']"
              type="email"
            />
            <v-text-field
              v-model="senha"
              :append-inner-icon="visivel ? 'mdi-eye-off' : 'mdi-eye'"
              autocomplete="current-password"
              label="Senha"
              prepend-inner-icon="mdi-lock-outline"
              :rules="[v => !!v || 'Informe a senha']"
              :type="visivel ? 'text' : 'password'"
              @click:append-inner="visivel = !visivel"
            />
            <v-btn block class="mt-2" color="primary" :loading="carregando" size="large" text="Entrar" type="submit" />
          </v-form>
          <BotaoGoogle @erro="erro = $event" />
          <v-btn block class="mt-3" text="Criar conta" to="/cadastro" variant="text" />
        </v-card-text>
      </v-card>
    </v-col>

    <!-- aviso: ao lado do login no computador e abaixo no celular -->
    <v-col cols="12" lg="4" md="5" sm="8">
      <v-alert border="start" color="secondary" icon="mdi-school" title="Trabalho de faculdade" variant="tonal">
        <p class="mb-3">
          Esta loja é um trabalho da disciplina Frameworks Modernos (UNEMAT Sinop). Não há vendas de verdade.
        </p>
        <p class="mb-4">As informações do projeto e do acesso de teste estão no repositório.</p>
        <v-btn
          color="secondary"
          href="https://github.com/joao-cost/loja-atletica-cyber"
          prepend-icon="mdi-github"
          rel="noopener"
          target="_blank"
          text="Ver o repositório"
          variant="flat"
        />
      </v-alert>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BotaoGoogle from '@/components/BotaoGoogle.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const email = ref('')
const senha = ref('')
const visivel = ref(false)
const carregando = ref(false)
const erro = ref('')

// o evento de submit do v-form informa se as regras foram atendidas
const entrar = async evento => {
  const { valid } = await evento
  if (!valid) return

  carregando.value = true
  erro.value = ''
  try {
    await auth.login(email.value, senha.value)
    router.push('/')
  } catch (error) {
    erro.value = error.message
  } finally {
    carregando.value = false
  }
}
</script>
