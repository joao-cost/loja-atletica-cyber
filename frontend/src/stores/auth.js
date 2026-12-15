import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { obterTokenGoogle } from '@/plugins/firebase'
import router from '@/router'

const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// Lê os dados guardados dentro do JWT (validade e cargo)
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

  // fetch usado em todas as chamadas à API: envia o token e trata 401/403
  const requisitar = async (caminho, method = 'GET', body) => {
    const headers = {}
    if (body) headers['Content-Type'] = 'application/json'
    if (token.value) headers.Authorization = `Bearer ${token.value}`

    let resposta
    try {
      resposta = await fetch(URL_API + caminho, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      })
    } catch {
      throw new Error('Não foi possível conectar à API')
    }

    const dados = await resposta.json().catch(() => ({}))

    // token recusado: encerra a sessão e volta ao login
    if ((resposta.status === 401 || resposta.status === 403) && !caminho.startsWith('/login')) {
      logout()
      router.push('/login')
      throw new Error('Sessão expirada. Faça login novamente.')
    }

    if (!resposta.ok) {
      throw new Error(dados.message || 'Erro na requisição')
    }
    return dados
  }

  const login = async (email, senha) => {
    iniciarSessao(await requisitar('/login', 'POST', { email, senha }))
  }

  const loginGoogle = async () => {
    const idToken = await obterTokenGoogle()
    iniciarSessao(await requisitar('/login/google', 'POST', { idToken }))
  }

  const cadastrar = async (nome, email, senha) => {
    await requisitar('/usuarios', 'POST', { nome, email, senha })
    await login(email, senha) // já entra com a conta criada
  }

  const logout = () => {
    token.value = null
    usuario.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
  }

  return { token, usuario, isAuthenticated, isAdmin, tokenExpirado, requisitar, login, loginGoogle, cadastrar, logout }
})
