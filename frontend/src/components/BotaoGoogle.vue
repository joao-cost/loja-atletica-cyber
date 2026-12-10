<template>
  <template v-if="googleHabilitado">
    <v-divider class="my-4" />
    <v-btn block :loading="carregando" prepend-icon="mdi-google" size="large" text="Entrar com Google" variant="outlined" @click="entrar" />
  </template>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { googleHabilitado } from '@/plugins/firebase'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits(['erro'])
const auth = useAuthStore()
const router = useRouter()
const carregando = ref(false)

const entrar = async () => {
  carregando.value = true
  emit('erro', '')
  try {
    await auth.loginGoogle()
    router.push('/')
  } catch (error) {
    // fechar a janela do Google não é um erro
    if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(error.code)) {
      emit('erro', error.code ? 'Não foi possível entrar com o Google' : error.message)
    }
  } finally {
    carregando.value = false
  }
}
</script>
