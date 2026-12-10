import router from '@/router'
import { useAuthStore } from '@/stores/auth'

const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// Todas as chamadas à API passam por aqui
const requisitar = async (caminho, { method = 'GET', body } = {}) => {
  const auth = useAuthStore()
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (auth.token) headers.Authorization = `Bearer ${auth.token}`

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
    auth.logout()
    router.push('/login')
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  if (!resposta.ok) {
    throw new Error(dados.message || 'Erro na requisição')
  }
  return dados
}

export const api = {
  get: caminho => requisitar(caminho),
  post: (caminho, body) => requisitar(caminho, { method: 'POST', body }),
  put: (caminho, body) => requisitar(caminho, { method: 'PUT', body }),
  delete: caminho => requisitar(caminho, { method: 'DELETE' }),
}
