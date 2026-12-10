// Reduz a foto no navegador e devolve o texto (data URL) que vai para o banco
export const reduzirImagem = async (arquivo, maximo = 800) => {
  let imagem
  try {
    imagem = await createImageBitmap(arquivo)
  } catch {
    throw new Error('Não foi possível ler esse arquivo como imagem')
  }

  const escala = Math.min(1, maximo / Math.max(imagem.width, imagem.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(imagem.width * escala)
  canvas.height = Math.round(imagem.height * escala)

  const contexto = canvas.getContext('2d')
  contexto.fillStyle = '#fff' // o JPEG não tem transparência
  contexto.fillRect(0, 0, canvas.width, canvas.height)
  contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height)

  return canvas.toDataURL('image/jpeg', 0.8)
}
