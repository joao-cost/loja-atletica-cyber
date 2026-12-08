import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '@/services/api'

// Lê a data de expiração (exp) guardada dentro do JWT
const expirado = token => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64)).exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

// o nome vem do localStorage como texto JSON
const usuarioSalvo = () => {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  // o estado começa com o que está no localStorage, assim a sessão sobrevive ao F5
  const token = ref(localStorage.getItem('token'))
  const usuario = ref(usuarioSalvo())

  const isAuthenticated = computed(() => !!token.value)
  const tokenExpirado = () => !token.value || expirado(token.value)

  const login = async (email, senha) => {
    const dados = await api.post('/login', { email, senha })
    token.value = dados.token
    usuario.value = dados.usuario
    localStorage.setItem('token', dados.token)
    localStorage.setItem('usuario', JSON.stringify(dados.usuario))
  }

  const logout = () => {
    token.value = null
    usuario.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
  }

  return { token, usuario, isAuthenticated, tokenExpirado, login, logout }
})
