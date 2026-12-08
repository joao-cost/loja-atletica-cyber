// 'AAAA-MM-DD' -> 'DD/MM/AAAA'
export const formatarData = data => data.split('-').reverse().join('/')

export const formatarMoeda = valor =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
