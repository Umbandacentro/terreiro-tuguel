import imageCompression from "browser-image-compression"

/**
 * Comprime uma imagem no navegador antes do upload.
 * - Reduz o tamanho para ~800KB (máximo)
 * - Redimensiona para no máximo 1600px de largura/altura
 * - Converte HEIC (iPhone) para JPEG automaticamente
 */
export async function comprimirImagem(file: File): Promise<File> {
  // Se já for pequena (< 500 KB), não precisa comprimir
  if (file.size <= 500 * 1024) return file

  // Se não for imagem, retorna direto
  if (!file.type.startsWith("image/")) return file

  try {
    const comprimida = await imageCompression(file, {
      maxSizeMB: 0.8,           // ~800 KB máximo
      maxWidthOrHeight: 1600,   // 1600px no maior lado
      useWebWorker: true,       // não trava a tela
      fileType: "image/jpeg",   // converte HEIC/PNG para JPEG
    })
    return comprimida
  } catch (error) {
    console.error("Erro ao comprimir imagem:", error)
    // Se falhar, envia o original (fallback)
    return file
  }
}