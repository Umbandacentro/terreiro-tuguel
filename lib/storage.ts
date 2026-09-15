import { createClient } from "@/lib/supabase/client"
import imageCompression from "browser-image-compression"

export type PastaStorage =
  | "orixas"
  | "giras"
  | "entidades"
  | "membros"
  | "pontos-cantados"

export async function uploadImagem(
  arquivo: File,
  pasta: PastaStorage,
  terreiroId: string
): Promise<{ url: string; path: string } | null> {
  try {
    const supabase = createClient()

    const comprimida = await imageCompression(arquivo, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    })

    const ext = arquivo.name.split(".").pop()?.toLowerCase() || "jpg"
    const nomeArquivo = `${crypto.randomUUID()}.${ext}`
    const path = `${pasta}/${terreiroId}/${nomeArquivo}`

    const { error } = await supabase.storage
      .from("imagens")
      .upload(path, comprimida, {
        cacheControl: "3600",
        upsert: false,
      })

    if (error) {
      console.error("Erro no upload:", error)
      return null
    }

    const { data } = supabase.storage.from("imagens").getPublicUrl(path)
    return { url: data.publicUrl, path }
  } catch (err) {
    console.error("Erro ao processar imagem:", err)
    return null
  }
}

export async function deletarImagem(path: string): Promise<boolean> {
  try {
    const supabase = createClient()
    const { error } = await supabase.storage.from("imagens").remove([path])
    return !error
  } catch {
    return false
  }
}

export function pathFromUrl(url: string): string | null {
  const marker = "/storage/v1/object/public/imagens/"
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return url.substring(idx + marker.length)
}