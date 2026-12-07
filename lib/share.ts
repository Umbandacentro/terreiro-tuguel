export type ShareData = {
  title?: string
  text?: string
  url?: string
}

export type ResultadoShare = "ok" | "cancelado" | "copiado" | "erro"

export async function compartilhar(
  data: ShareData
): Promise<ResultadoShare> {
  // 1. Tenta Web Share API nativa (Android, iOS, alguns desktops)
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share(data)
      return "ok"
    } catch (err) {
      // AbortError = usuário cancelou o compartilhamento (não é erro)
      if (err instanceof Error && err.name === "AbortError") {
        return "cancelado"
      }
      // Outros erros → tenta fallback
    }
  }

  // 2. Fallback: copia URL pra área de transferência
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    data.url
  ) {
    try {
      await navigator.clipboard.writeText(data.url)
      return "copiado"
    } catch {
      return "erro"
    }
  }

  return "erro"
}

export function suportaShare(): boolean {
  return typeof navigator !== "undefined" && !!navigator.share
}