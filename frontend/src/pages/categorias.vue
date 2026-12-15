<template>
  <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-4">
    <h1 class="text-headline-medium">Categorias</h1>
    <v-btn color="primary" prepend-icon="mdi-plus" text="Nova categoria" @click="novo" />
  </div>

  <v-card>
    <v-data-table
      :headers="headers"
      :items="categorias"
      :loading="carregando"
      loading-text="Carregando categorias..."
      :mobile="mobile"
      no-data-text="Nenhuma categoria cadastrada"
    >
      <template #item.acoes="{ item }">
        <v-btn aria-label="Editar" icon="mdi-pencil" size="small" variant="text" @click="editar(item.id)" />
        <v-btn aria-label="Excluir" color="error" icon="mdi-delete" size="small" variant="text" @click="pedirExclusao(item)" />
      </template>
    </v-data-table>
  </v-card>

  <v-dialog v-model="formAberto" max-width="500" persistent>
    <CategoriaForm :categoria="selecionado" :salvando="salvando" @cancelar="formAberto = false" @salvar="salvar" />
  </v-dialog>

  <ConfirmDialog
    v-model="confirmacaoAberta"
    :carregando="excluindo"
    :mensagem="`Deseja excluir a categoria ${paraExcluir?.nome}?`"
    @confirmar="excluir"
  />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useDisplay } from 'vuetify'
import CategoriaForm from '@/components/CategoriaForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'

const auth = useAuthStore()
const notificacao = useNotificacaoStore()
const { mobile } = useDisplay()

const headers = [
  { title: 'Nome', key: 'nome' },
  { title: 'Descrição', key: 'descricao' },
  { title: 'Itens', key: 'totalItens', align: 'center' },
  { title: 'Ações', key: 'acoes', align: 'end', sortable: false },
]

const categorias = ref([])
const carregando = ref(false)

const formAberto = ref(false)
const selecionado = ref(null)
const salvando = ref(false)

const confirmacaoAberta = ref(false)
const paraExcluir = ref(null)
const excluindo = ref(false)

const carregar = async () => {
  carregando.value = true
  try {
    categorias.value = await auth.requisitar('/categorias')
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    carregando.value = false
  }
}

const novo = () => {
  selecionado.value = null
  formAberto.value = true
}

const editar = async id => {
  try {
    selecionado.value = await auth.requisitar(`/categorias/${id}`)
    formAberto.value = true
  } catch (error) {
    notificacao.erro(error.message)
  }
}

const salvar = async dados => {
  salvando.value = true
  try {
    const resposta = selecionado.value
      ? await auth.requisitar(`/categorias/${selecionado.value.id}`, 'PUT', dados)
      : await auth.requisitar('/categorias', 'POST', dados)
    notificacao.sucesso(resposta.message)
    formAberto.value = false
    carregar()
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    salvando.value = false
  }
}

const pedirExclusao = categoria => {
  paraExcluir.value = categoria
  confirmacaoAberta.value = true
}

const excluir = async () => {
  excluindo.value = true
  try {
    const resposta = await auth.requisitar(`/categorias/${paraExcluir.value.id}`, 'DELETE')
    notificacao.sucesso(resposta.message)
    carregar()
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    excluindo.value = false
    confirmacaoAberta.value = false
  }
}

onMounted(carregar)
</script>
