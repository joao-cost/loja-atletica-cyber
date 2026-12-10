import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { obterTokenGoogle } from '@/plugins/firebase'
import { api } from '@/services/api'

// Lê os dados guardados dentro do JWT (validade e perfil)
const lerToken = token => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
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
  // só controla o que a tela mostra: quem barra de verdade é a API
  const isAdmin = computed(() => !!token.value && lerToken(token.value)?.cargo === 'admin')
  const tokenExpirado = () => !(lerToken(token.value || '')?.exp * 1000 > Date.now())

  // guarda o token e o usuário devolvidos pela API
  const iniciarSessao = dados => {
    token.value = dados.token
    usuario.value = dados.usuario
    localStorage.setItem('token', dados.token)
    localStorage.setItem('usuario', JSON.stringify(dados.usuario))
  }

  const login = async (email, senha) => {
    iniciarSessao(await api.post('/login', { email, senha }))
  }

  const loginGoogle = async () => {
    const idToken = await obterTokenGoogle()
    iniciarSessao(await api.post('/login/google', { idToken }))
  }

  const cadastrar = async (nome, email, senha) => {
    await api.post('/usuarios', { nome, email, senha })
    await login(email, senha) // já entra com a conta criada
  }

  const logout = () => {
    token.value = null
    usuario.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
  }

  return { token, usuario, isAuthenticated, isAdmin, tokenExpirado, login, loginGoogle, cadastrar, logout }
})
