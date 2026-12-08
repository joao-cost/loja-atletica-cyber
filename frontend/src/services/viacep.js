// API pública externa: https://viacep.com.br
export const buscarCep = async cep => {
  let resposta
  try {
    resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    throw new Error('Não foi possível consultar o ViaCEP')
  }
  if (!resposta.ok) throw new Error('Não foi possível consultar o ViaCEP')

  const dados = await resposta.json()
  if (dados.erro) throw new Error('CEP não encontrado')
  return dados
}
