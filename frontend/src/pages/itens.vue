<template>
  <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-4">
    <h1 class="text-headline-medium">Itens</h1>
    <v-btn color="primary" prepend-icon="mdi-plus" text="Novo item" @click="novo" />
  </div>

  <!-- filtros enviados para a API por query string -->
  <v-card class="mb-4">
    <v-card-text>
      <v-form @submit.prevent="carregar">
        <v-row>
          <v-col cols="12" md="5">
            <v-text-field v-model="filtros.nome" clearable hide-details label="Nome" />
          </v-col>
          <v-col cols="12" sm="6" md="4">
            <v-select v-model="filtros.categoriaId" clearable hide-details item-title="nome" item-value="id" :items="categorias" label="Categoria" @update:model-value="carregar" />
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select v-model="filtros.disponivel" clearable hide-details :items="situacoes" label="Situação" @update:model-value="carregar" />
          </v-col>
        </v-row>
        <div class="d-flex justify-end ga-2 mt-4">
          <v-btn text="Limpar" variant="text" @click="limpar" />
          <v-btn color="primary" prepend-icon="mdi-magnify" text="Buscar" type="submit" variant="tonal" />
        </div>
      </v-form>
    </v-card-text>
  </v-card>

  <v-card>
    <v-data-table
      :headers="headers"
      :items="itens"
      :loading="carregando"
      loading-text="Carregando itens..."
      :mobile="mobile"
      no-data-text="Nenhum item encontrado"
    >
      <template #item.nome="{ item }">
        <div class="d-flex align-center ga-3">
          <v-avatar color="background" rounded="lg" size="40">
            <v-img v-if="item.imagem" alt="" cover :src="item.imagem" />
            <v-icon v-else icon="mdi-image-off-outline" size="small" />
          </v-avatar>
          {{ item.nome }}
        </div>
      </template>
      <template #item.preco="{ item }">{{ formatarMoeda(item.preco) }}</template>
      <template #item.dataLancamento="{ item }">{{ formatarData(item.dataLancamento) }}</template>
      <template #item.disponivel="{ item }">
        <v-chip :color="item.disponivel ? 'success' : 'grey'" size="small">{{ item.disponivel ? 'Disponível' : 'Indisponível' }}</v-chip>
      </template>
      <template #item.acoes="{ item }">
        <v-btn aria-label="Editar" icon="mdi-pencil" size="small" variant="text" @click="editar(item.id)" />
        <v-btn aria-label="Excluir" color="error" icon="mdi-delete" size="small" variant="text" @click="pedirExclusao(item)" />
      </template>
    </v-data-table>
  </v-card>

  <v-dialog v-model="formAberto" max-width="700" persistent>
    <ItemForm :categorias="categorias" :item="selecionado" :salvando="salvando" @cancelar="formAberto = false" @salvar="salvar" />
  </v-dialog>

  <ConfirmDialog
    v-model="confirmacaoAberta"
    :carregando="excluindo"
    :mensagem="`Deseja excluir o item ${paraExcluir?.nome}?`"
    @confirmar="excluir"
  />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useDisplay } from 'vuetify'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ItemForm from '@/components/ItemForm.vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'

// 'AAAA-MM-DD' -> 'DD/MM/AAAA'
const formatarData = data => data.split('-').reverse().join('/')
const formatarMoeda = valor => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const auth = useAuthStore()
const notificacao = useNotificacaoStore()
const { mobile } = useDisplay()

const headers = [
  { title: 'Nome', key: 'nome' },
  { title: 'Categoria', key: 'categoriaNome' },
  { title: 'Preço', key: 'preco' },
  { title: 'Estoque', key: 'estoque' },
  { title: 'Lançamento', key: 'dataLancamento' },
  { title: 'Situação', key: 'disponivel' },
  { title: 'Ações', key: 'acoes', align: 'end', sortable: false },
]
const situacoes = [
  { title: 'Disponíveis', value: 'true' },
  { title: 'Indisponíveis', value: 'false' },
]
const semFiltros = () => ({ nome: '', categoriaId: null, disponivel: null })

const itens = ref([])
const categorias = ref([])
const filtros = ref(semFiltros())
const carregando = ref(false)

const formAberto = ref(false)
const selecionado = ref(null)
const salvando = ref(false)

const confirmacaoAberta = ref(false)
const paraExcluir = ref(null)
const excluindo = ref(false)

const carregar = async () => {
  // monta a query string apenas com os filtros preenchidos
  const query = new URLSearchParams()
  for (const [chave, valor] of Object.entries(filtros.value)) {
    if (valor) query.set(chave, valor)
  }

  carregando.value = true
  try {
    itens.value = await auth.requisitar(`/itens?${query}`)
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    carregando.value = false
  }
}

const carregarCategorias = async () => {
  try {
    categorias.value = await auth.requisitar('/categorias')
  } catch (error) {
    notificacao.erro(error.message)
  }
}

const limpar = () => {
  filtros.value = semFiltros()
  carregar()
}

const novo = () => {
  selecionado.value = null
  formAberto.value = true
}

const editar = async id => {
  try {
    selecionado.value = await auth.requisitar(`/itens/${id}`)
    formAberto.value = true
  } catch (error) {
    notificacao.erro(error.message)
  }
}

const salvar = async dados => {
  salvando.value = true
  try {
    const resposta = selecionado.value
      ? await auth.requisitar(`/itens/${selecionado.value.id}`, 'PUT', dados)
      : await auth.requisitar('/itens', 'POST', dados)
    notificacao.sucesso(resposta.message)
    formAberto.value = false
    carregar()
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    salvando.value = false
  }
}

const pedirExclusao = item => {
  paraExcluir.value = item
  confirmacaoAberta.value = true
}

const excluir = async () => {
  excluindo.value = true
  try {
    const resposta = await auth.requisitar(`/itens/${paraExcluir.value.id}`, 'DELETE')
    notificacao.sucesso(resposta.message)
    carregar()
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    excluindo.value = false
    confirmacaoAberta.value = false
  }
}

onMounted(() => {
  carregarCategorias()
  carregar()
})
</script>
