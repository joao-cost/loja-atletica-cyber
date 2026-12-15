<template>
  <v-card :title="item ? 'Editar item' : 'Novo item'">
    <v-card-text>
      <v-form @submit.prevent="enviar">
        <v-row>
          <v-col cols="12" sm="7">
            <v-text-field v-model="nome" :error-messages="errors.nome" label="Nome" maxlength="100" />
          </v-col>
          <v-col cols="12" sm="5">
            <v-autocomplete
              v-model="categoriaId"
              :error-messages="errors.categoriaId"
              item-title="nome"
              item-value="id"
              :items="categorias"
              label="Categoria"
              no-data-text="Nenhuma categoria cadastrada"
            />
          </v-col>
          <v-col cols="12">
            <v-textarea v-model="descricao" counter :error-messages="errors.descricao" label="Descrição" maxlength="500" rows="2" />
          </v-col>
          <v-col cols="12" sm="4">
            <v-text-field v-model="preco" :error-messages="errors.preco" label="Preço" min="0" prefix="R$" step="0.01" type="number" />
          </v-col>
          <v-col cols="12" sm="4">
            <v-text-field v-model="estoque" :error-messages="errors.estoque" label="Estoque" min="0" step="1" type="number" />
          </v-col>
          <v-col cols="12" sm="4">
            <v-text-field v-model="dataLancamento" :error-messages="errors.dataLancamento" label="Lançamento ou evento" type="date" />
          </v-col>
          <v-col cols="12" sm="4">
            <v-text-field
              v-model="cepRetirada"
              append-inner-icon="mdi-magnify"
              :error-messages="erroCep || errors.cepRetirada"
              label="CEP de onde retirar"
              :loading="consultando"
              maxlength="9"
              @click:append-inner="consultarCep"
            />
          </v-col>
          <v-col cols="12" sm="8">
            <v-text-field
              v-model="localRetirada"
              :error-messages="errors.localRetirada"
              hint="Onde o cliente busca o produto. O CEP preenche o endereço"
              label="Endereço para retirada"
              maxlength="200"
              persistent-hint
            />
          </v-col>
          <v-col cols="12" :sm="temFoto ? 8 : 12">
            <v-text-field
              v-model="imagem"
              :error-messages="errors.imagem"
              label="Link da foto (opcional)"
              placeholder="https://..."
              prepend-inner-icon="mdi-link"
            />
          </v-col>
          <v-col v-if="temFoto" cols="12" sm="4">
            <v-img alt="Prévia da foto" height="120" :src="imagem.trim()" />
          </v-col>
          <v-col cols="12">
            <v-switch v-model="disponivel" color="primary" hide-details label="Disponível para venda" />
          </v-col>
        </v-row>
        <button hidden type="submit" />
      </v-form>
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn text="Cancelar" variant="text" @click="emit('cancelar')" />
      <v-btn color="primary" :loading="salvando" text="Salvar" variant="flat" @click="enviar" />
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { useField, useForm } from 'vee-validate'
import { computed, ref, watch } from 'vue'

const props = defineProps({
  item: { type: Object, default: null }, // null = cadastro
  categorias: { type: Array, required: true },
  salvando: Boolean,
})
const emit = defineEmits(['salvar', 'cancelar'])

const vazio = valor => valor === null || valor === undefined || String(valor).trim() === ''
const somenteDigitos = valor => (valor || '').replace(/\D/g, '')

// link da internet ou uma das fotos de exemplo, em /produtos/
const linkValido = valor => (valor || '').trim().length <= 500
  && /^(https?:\/\/\S+|\/produtos\/[\w-]+\.webp)$/i.test((valor || '').trim())

const { handleSubmit, errors } = useForm({
  initialValues: props.item
    ? { ...props.item }
    : { nome: '', descricao: '', preco: '', estoque: '', dataLancamento: '', disponivel: true, cepRetirada: '', localRetirada: '', categoriaId: null, imagem: null },
  validationSchema: {
    nome: valor => valor?.trim().length >= 3 || 'Informe um nome com pelo menos 3 caracteres',
    descricao: valor => !vazio(valor) || 'Informe a descrição',
    preco: valor => (!vazio(valor) && Number(valor) >= 0 && Number(valor) <= 99999999.99) || 'Informe um preço válido',
    estoque: valor => (!vazio(valor) && Number.isInteger(Number(valor)) && Number(valor) >= 0 && Number(valor) <= 1000000) || 'Informe um número inteiro, zero ou mais',
    dataLancamento: valor => /^[1-9]\d{3}-\d{2}-\d{2}$/.test(valor) || 'Informe uma data válida',
    cepRetirada: valor => /^\d{5}-?\d{3}$/.test(valor) || 'Informe um CEP com 8 dígitos',
    localRetirada: valor => valor?.trim().length >= 3 || 'Informe o endereço para retirada',
    categoriaId: valor => !!valor || 'Selecione a categoria',
    imagem: valor => vazio(valor) || linkValido(valor) || 'Informe um link http ou https com até 500 caracteres',
  },
})

const { value: nome } = useField('nome')
const { value: descricao } = useField('descricao')
const { value: preco } = useField('preco')
const { value: estoque } = useField('estoque')
const { value: dataLancamento } = useField('dataLancamento')
const { value: disponivel } = useField('disponivel')
const { value: cepRetirada } = useField('cepRetirada')
const { value: localRetirada } = useField('localRetirada')
const { value: categoriaId } = useField('categoriaId')
const { value: imagem } = useField('imagem')

// a prévia só aparece quando o campo tem um link
const temFoto = computed(() => linkValido(imagem.value))

// API pública externa: https://viacep.com.br
const buscarCep = async cep => {
  let resposta
  try {
    resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(8000) })
  } catch {
    throw new Error('Não foi possível consultar o ViaCEP')
  }
  if (!resposta.ok) throw new Error('Não foi possível consultar o ViaCEP')

  const dados = await resposta.json()
  if (dados.erro) throw new Error('CEP não encontrado')
  return dados
}

const consultando = ref(false)
const erroCep = ref('')

const consultarCep = async () => {
  const digitos = somenteDigitos(cepRetirada.value)
  if (digitos.length !== 8) return

  consultando.value = true
  erroCep.value = ''
  try {
    const dados = await buscarCep(digitos)
    // ignora a resposta se o CEP mudou enquanto a consulta acontecia
    if (digitos !== somenteDigitos(cepRetirada.value)) return
    // CEPs de cidade inteira vêm sem rua e bairro
    const endereco = [dados.logradouro, dados.bairro, `${dados.localidade} - ${dados.uf}`]
    localRetirada.value = endereco.filter(Boolean).join(', ')
  } catch (error) {
    erroCep.value = error.message
  } finally {
    consultando.value = false
  }
}

// consulta automaticamente quando o CEP é alterado
watch(cepRetirada, () => {
  erroCep.value = ''
  consultarCep()
})

const enviar = handleSubmit(valores => {
  emit('salvar', {
    nome: valores.nome.trim(),
    descricao: valores.descricao.trim(),
    preco: Number(valores.preco),
    estoque: Number(valores.estoque),
    dataLancamento: valores.dataLancamento,
    disponivel: !!valores.disponivel,
    cepRetirada: somenteDigitos(valores.cepRetirada),
    localRetirada: valores.localRetirada.trim(),
    categoriaId: valores.categoriaId,
    imagem: valores.imagem?.trim() || null,
  })
})
</script>
