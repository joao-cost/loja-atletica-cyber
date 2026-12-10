<template>
  <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-4">
    <h1 class="text-headline-medium">Usuários</h1>
    <v-btn color="primary" prepend-icon="mdi-plus" text="Novo usuário" @click="novo" />
  </div>

  <v-card>
    <v-data-table
      :headers="headers"
      :items="usuarios"
      :loading="carregando"
      loading-text="Carregando usuários..."
      :mobile="mobile"
      no-data-text="Nenhum usuário cadastrado"
    >
      <template #item.cargo="{ item }">
        <v-chip :color="item.cargo === 'admin' ? 'secondary' : 'grey'" size="small">
          {{ item.cargo === 'admin' ? 'Administrador' : 'Cliente' }}
        </v-chip>
      </template>
      <template #item.acoes="{ item }">
        <v-btn aria-label="Editar" icon="mdi-pencil" size="small" variant="text" @click="editar(item.id)" />
        <v-btn aria-label="Excluir" color="error" :disabled="item.id === auth.usuario?.id" icon="mdi-delete" size="small" variant="text" @click="pedirExclusao(item)" />
      </template>
    </v-data-table>
  </v-card>

  <v-dialog v-model="formAberto" max-width="500" persistent>
    <UsuarioForm :salvando="salvando" :usuario="selecionado" @cancelar="formAberto = false" @salvar="salvar" />
  </v-dialog>

  <ConfirmDialog
    v-model="confirmacaoAberta"
    :carregando="excluindo"
    :mensagem="`Deseja excluir o usuário ${paraExcluir?.nome}?`"
    @confirmar="excluir"
  />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useDisplay } from 'vuetify'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import UsuarioForm from '@/components/UsuarioForm.vue'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import { useNotificacaoStore } from '@/stores/notificacao'

const auth = useAuthStore()
const notificacao = useNotificacaoStore()
const { mobile } = useDisplay()

const headers = [
  { title: 'Nome', key: 'nome' },
  { title: 'E-mail', key: 'email' },
  { title: 'Cargo', key: 'cargo' },
  { title: 'Ações', key: 'acoes', align: 'end', sortable: false },
]

const usuarios = ref([])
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
    usuarios.value = await api.get('/usuarios')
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
    selecionado.value = await api.get(`/usuarios/${id}`)
    formAberto.value = true
  } catch (error) {
    notificacao.erro(error.message)
  }
}

const salvar = async dados => {
  salvando.value = true
  try {
    const resposta = selecionado.value
      ? await api.put(`/usuarios/${selecionado.value.id}`, dados)
      : await api.post('/usuarios/admin', dados)
    notificacao.sucesso(resposta.message)
    formAberto.value = false
    carregar()
  } catch (error) {
    notificacao.erro(error.message)
  } finally {
    salvando.value = false
  }
}

const pedirExclusao = usuario => {
  paraExcluir.value = usuario
  confirmacaoAberta.value = true
}

const excluir = async () => {
  excluindo.value = true
  try {
    const resposta = await api.delete(`/usuarios/${paraExcluir.value.id}`)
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
