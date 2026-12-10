import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useAuthStore } from './auth'

// Carrinho de cada usuário, guardado no navegador
export const useCarrinhoStore = defineStore('carrinho', () => {
  const auth = useAuthStore()
  const itens = ref([])

  const chave = () => `carrinho_${auth.usuario?.id}`

  const salvar = () => localStorage.setItem(chave(), JSON.stringify(itens.value))

  const carregar = () => {
    try {
      itens.value = auth.usuario ? JSON.parse(localStorage.getItem(chave())) || [] : []
    } catch {
      itens.value = []
    }
  }

  // troca o carrinho quando muda o usuário logado
  watch(() => auth.usuario?.id, carregar, { immediate: true })

  const quantidadeTotal = computed(() => itens.value.reduce((soma, i) => soma + i.quantidade, 0))
  const valorTotal = computed(() => itens.value.reduce((soma, i) => soma + i.preco * i.quantidade, 0))

  // devolve false quando não há mais estoque
  const adicionar = item => {
    const existente = itens.value.find(i => i.id === item.id)
    if ((existente?.quantidade || 0) >= item.estoque) return false

    if (existente) {
      existente.quantidade++
    } else {
      itens.value.push({ id: item.id, nome: item.nome, preco: item.preco, estoque: item.estoque, quantidade: 1 })
    }
    salvar()
    return true
  }

  const alterarQuantidade = (id, quantidade) => {
    const item = itens.value.find(i => i.id === id)
    if (!item) return
    item.quantidade = Math.min(Math.max(quantidade, 1), item.estoque)
    salvar()
  }

  const remover = id => {
    itens.value = itens.value.filter(i => i.id !== id)
    salvar()
  }

  const limpar = () => {
    itens.value = []
    salvar()
  }

  // atualiza preço e estoque com os dados da API e tira o que não está mais à venda
  const sincronizar = disponiveis => {
    itens.value = itens.value.flatMap(item => {
      const atual = disponiveis.find(d => d.id === item.id)
      if (!atual || atual.estoque === 0) return []
      return [{ id: atual.id, nome: atual.nome, preco: atual.preco, estoque: atual.estoque, quantidade: Math.min(item.quantidade, atual.estoque) }]
    })
    salvar()
  }

  return { itens, quantidadeTotal, valorTotal, adicionar, alterarQuantidade, remover, limpar, sincronizar }
})
