import { createClient } from "@/lib/supabase/client"
import imageCompression from "browser-image-compression"

export type PastaStorage =
  | "orixas"
  | "giras"
  | "entidades"
  | "membros"
  | "pontos-cantados"
  | "avisos"
  | "sobre"

export type FonteAudio = "upload" | "youtube" | "soundcloud"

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

export async function uploadAudio(
  arquivo: File,
  terreiroId: string
): Promise<{ url: string; path: string; duracaoSeg: number } | null> {
  try {
    const supabase = createClient()

    if (arquivo.size > 10 * 1024 * 1024) {
      console.error("Áudio muito grande (máx 10MB)")
      return null
    }

    const ext = arquivo.name.split(".").pop()?.toLowerCase() || "mp3"
    const nomeArquivo = `${crypto.randomUUID()}.${ext}`
    const path = `pontos-cantados/${terreiroId}/${nomeArquivo}`

    const { error } = await supabase.storage
      .from("imagens")
      .upload(path, arquivo, {
        cacheControl: "3600",
        upsert: false,
        contentType: arquivo.type,
      })

    if (error) {
      console.error("Erro no upload de áudio:", error)
      return null
    }

    const { data } = supabase.storage.from("imagens").getPublicUrl(path)
    const duracaoSeg = await obterDuracaoAudio(data.publicUrl)

    return { url: data.publicUrl, path, duracaoSeg }
  } catch (err) {
    console.error("Erro ao processar áudio:", err)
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

function obterDuracaoAudio(url: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio()
    audio.preload = "metadata"
    audio.onloadedmetadata = () => {
      resolve(Math.round(audio.duration || 0))
    }
    audio.onerror = () => resolve(0)
    audio.src = url
  })
}

export function formatarDuracao(seg: number): string {
  if (!seg) return ""
  const min = Math.floor(seg / 60)
  const s = seg % 60
  return `${min}:${s.toString().padStart(2, "0")}`
}

// ============================================================
// Detecção de fonte de áudio
// ============================================================

export function detectarFonteAudio(url: string): FonteAudio | null {
  if (!url) return null
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube"
  if (url.includes("soundcloud.com")) return "soundcloud"
  if (url.includes("supabase.co")) return "upload"
  return null
}

export function extrairIdYoutube(url: string): string | null {
  if (!url) return null
  // Formatos suportados:
  // - youtube.com/watch?v=XXXX
  // - youtu.be/XXXX
  // - youtube.com/embed/XXXX
  // - youtube.com/shorts/XXXX
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match ? match[1] : null
}

export function urlEmbedYoutube(url: string): string | null {
  const id = extrairIdYoutube(url)
  if (!id) return null
  return `https://www.youtube.com/embed/${id}`
}

export function urlEmbedSoundcloud(url: string): string | null {
  if (!url.includes("soundcloud.com")) return null
  // SoundCloud usa URL encodada
  const encoded = encodeURIComponent(url)
  return `https://w.soundcloud.com/player/?url=${encoded}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`
}

export function validarUrlAudio(url: string, fonte: FonteAudio): boolean {
  if (!url) return false
  if (fonte === "youtube") return !!extrairIdYoutube(url)
  if (fonte === "soundcloud") return url.includes("soundcloud.com")
  if (fonte === "upload") return url.includes("supabase.co")
  return false
}