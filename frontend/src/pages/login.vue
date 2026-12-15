<template>
  <div class="tela d-flex align-center justify-center">
    <v-card class="cartao w-100" rounded="xl">
      <v-row no-gutters>
        <!-- informações: à esquerda no computador e abaixo do login no celular -->
        <v-col class="apresentacao d-flex flex-column align-center justify-center text-center pa-8" cols="12" md="6" order="2" order-md="1">
          <img alt="Atlética Cyber - UNEMAT Sinop" class="logotipo mb-4" src="/cyber/logotipo.webp">
          <img alt="" class="d-none d-md-block mb-6" height="220" src="/cyber/gorila.webp">
          <h2 class="text-headline-small font-weight-bold mb-2">Trabalho de faculdade</h2>
          <p class="mb-2">
            Esta loja é um trabalho da disciplina Frameworks Modernos (UNEMAT Sinop). Não há vendas de verdade.
          </p>
          <p class="mb-5">As informações do projeto e do acesso de teste estão no repositório.</p>
          <v-btn
            href="https://github.com/joao-cost/loja-atletica-cyber"
            prepend-icon="mdi-github"
            rel="noopener"
            target="_blank"
            text="Ver o repositório"
            variant="outlined"
          />
        </v-col>

        <v-col class="d-flex align-center pa-6 pa-sm-10" cols="12" md="6" order="1" order-md="2">
          <div class="w-100">
          <img alt="" class="d-block mx-auto mb-3" height="96" src="/cyber/cabeca.webp">
          <h1 class="text-headline-medium text-center">Entrar</h1>
          <p class="text-center text-medium-emphasis mb-6">Loja Atlética Cyber</p>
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
          </div>
        </v-col>
      </v-row>
    </v-card>
  </div>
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

<style scoped>
.tela {
  min-height: calc(100vh - 64px);
}

.cartao {
  max-width: 940px;
}

.apresentacao {
  background: linear-gradient(150deg, #05060a 25%, #0d4f73 75%, #1884bc);
}

.logotipo {
  width: 100%;
  max-width: 300px;
}
</style>
