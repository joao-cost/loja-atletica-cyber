import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useAuthStore } from './auth'

// Carrinho mantido apenas no estado do Pinia: vale enquanto a página estiver aberta
export const useCarrinhoStore = defineStore('carrinho', () => {
  const auth = useAuthStore()
  const itens = ref([])

  // totais que aparecem no carrinho
  const quantidadeTotal = computed(() => itens.value.reduce((soma, i) => soma + i.quantidade, 0))
  const valorTotal = computed(() => itens.value.reduce((soma, i) => soma + i.preco * i.quantidade, 0))

  // devolve false quando não há mais estoque
  const adicionar = item => {
    const existente = itens.value.find(i => i.id === item.id)
    if ((existente?.quantidade || 0) >= item.estoque) return false

    if (existente) {
      existente.quantidade++
    } else {
      itens.value.push({ id: item.id, nome: item.nome, imagem: item.imagem, preco: item.preco, estoque: item.estoque, quantidade: 1 })
    }
    return true
  }

  // nao deixa ficar menos que 1 nem mais que o estoque
  const alterarQuantidade = (id, quantidade) => {
    const item = itens.value.find(i => i.id === id)
    if (!item) return
    item.quantidade = Math.min(Math.max(quantidade, 1), item.estoque)
  }

  const remover = id => {
    itens.value = itens.value.filter(i => i.id !== id)
  }

  const limpar = () => {
    itens.value = []
  }

  // atualiza preço e estoque com os dados da API e tira o que não está mais à venda
  const sincronizar = disponiveis => {
    itens.value = itens.value.flatMap(item => {
      const atual = disponiveis.find(d => d.id === item.id)
      if (!atual || atual.estoque === 0) return []
      return [{ id: atual.id, nome: atual.nome, imagem: atual.imagem, preco: atual.preco, estoque: atual.estoque, quantidade: Math.min(item.quantidade, atual.estoque) }]
    })
  }

  // ao sair ou trocar de usuário, o carrinho é esvaziado
  watch(() => auth.usuario?.id, limpar)

  return { itens, quantidadeTotal, valorTotal, adicionar, alterarQuantidade, remover, limpar, sincronizar }
})
