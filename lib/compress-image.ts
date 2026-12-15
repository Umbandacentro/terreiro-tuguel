import imageCompression from "browser-image-compression"

/**
 * Comprime uma imagem no navegador antes do upload.
 * - Reduz o tamanho para ~350 KB (máximo)
 * - Redimensiona para no máximo 1200px no maior lado
 * - Converte para JPEG para manter o peso baixo no envio mobile
 */
export async function comprimirImagem(file: File): Promise<File> {
  // Se não for imagem, retorna direto
  if (!file.type.startsWith("image/")) return file

  // Se já for pequena (< 300 KB), não precisa comprimir
  if (file.size <= 300 * 1024) return file

  try {
    const comprimida = await imageCompression(file, {
      maxSizeMB: 0.35,          // ~350 KB por imagem
      maxWidthOrHeight: 1200,   // 1200px no maior lado
      useWebWorker: true,       // evita travar a interface
      fileType: "image/jpeg",   // padroniza em JPEG leve
    })

    const nomeJpg = file.name.replace(/\.[^.]+$/, "") + ".jpg"
    return new File([comprimida], nomeJpg, {
      type: "image/jpeg",
      lastModified: Date.now(),
    })
  } catch (error) {
    console.error("Erro ao comprimir imagem:", error)
    return file
  }
}