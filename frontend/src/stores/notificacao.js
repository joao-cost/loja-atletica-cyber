import { defineStore } from 'pinia'
import { ref } from 'vue'

// Mensagens exibidas pelo v-snackbar
export const useNotificacaoStore = defineStore('notificacao', () => {
  const visivel = ref(false)
  const mensagem = ref('')
  const cor = ref('success')

  const mostrar = (texto, tipo) => {
    mensagem.value = texto
    cor.value = tipo
    visivel.value = true
  }

  const sucesso = texto => mostrar(texto, 'success')
  const erro = texto => mostrar(texto, 'error')

  return { visivel, mensagem, cor, sucesso, erro }
})
