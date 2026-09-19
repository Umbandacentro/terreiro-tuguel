"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Search,
  Music,
  Headphones,
  PlayCircle,
  Cloud,
} from "lucide-react"
import {
  formatarDuracao,
  detectarFonteAudio,
  urlEmbedYoutube,
  urlEmbedSoundcloud,
  type FonteAudio,
} from "@/lib/storage"
import { cn } from "@/lib/utils"

type Ponto = {
  id: string
  titulo: string
  letra: string | null
  linha: string | null
  audio_url: string | null
  audio_duracao_seg: number | null
  fonte_audio: string | null
  ativo: boolean
  entidades: { id: string; nome: string; linha: string | null }[] | null
}

export function ListaPontosReadonly({
  pontosIniciais,
  linhasDisponiveis,
}: {
  pontosIniciais: Ponto[]
  linhasDisponiveis: string[]
}) {
  const [busca, setBusca] = useState("")
  const [filtroLinha, setFiltroLinha] = useState<string>("todas")

  const filtrados = useMemo(() => {
    return pontosIniciais.filter((p) => {
      if (filtroLinha !== "todas" && p.linha !== filtroLinha) return false
      if (busca) {
        const b = busca.toLowerCase()
        return (
          p.titulo.toLowerCase().includes(b) ||
          (p.letra?.toLowerCase().includes(b) ?? false) ||
          (p.linha?.toLowerCase().includes(b) ?? false) ||
          (p.entidades?.some((e) => e.nome.toLowerCase().includes(b)) ?? false)
        )
      }
      return true
    })
  }, [pontosIniciais, busca, filtroLinha])

  function renderPlayer(p: Ponto) {
    if (!p.audio_url) {
      return (
        <p className="text-xs text-muted-foreground italic">
          Sem áudio cadastrado
        </p>
      )
    }

    const fonte =
      (p.fonte_audio as FonteAudio) ||
      detectarFonteAudio(p.audio_url) ||
      "upload"

    if (fonte === "youtube") {
      const embedUrl = urlEmbedYoutube(p.audio_url)
      if (!embedUrl) return null
      return (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <PlayCircle className="h-3 w-3 text-red-600" />
            YouTube
          </div>
          <div className="aspect-video w-full rounded overflow-hidden bg-black">
            <iframe
              src={embedUrl}
              title={p.titulo}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )
    }

    if (fonte === "soundcloud") {
      const embedUrl = urlEmbedSoundcloud(p.audio_url)
      if (!embedUrl) return null
      return (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Cloud className="h-3 w-3 text-orange-500" />
            SoundCloud
          </div>
          <iframe
            width="100%"
            height="120"
            scrolling="no"
            frameBorder="no"
            allow="autoplay"
            src={embedUrl}
            title={p.titulo}
          />
        </div>
      )
    }

    return (
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Headphones className="h-3 w-3" />
          {p.audio_duracao_seg
            ? formatarDuracao(p.audio_duracao_seg)
            : "Áudio"}
        </div>
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <audio
          controls
          preload="none"
          className="w-full h-9"
          src={p.audio_url}
        >
          Seu navegador não suporta áudio.
        </audio>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título, letra ou linha..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={filtroLinha}
          onChange={(e) => setFiltroLinha(e.target.value)}
          className="border rounded-md px-3 text-sm bg-background"
        >
          <option value="todas">Todas as linhas</option>
          {linhasDisponiveis.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length} {filtrados.length === 1 ? "ponto" : "pontos"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <Music className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {pontosIniciais.length === 0
              ? "Nenhum ponto cadastrado ainda."
              : "Nenhum ponto encontrado com esses filtros."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtrados.map((p) => (
            <div
              key={p.id}
              className={cn("border rounded-lg p-4 space-y-3 bg-card")}
            >
              <div className="min-w-0">
                <h3 className="font-semibold truncate">{p.titulo}</h3>
                <div className="flex flex-wrap items-center gap-1 mt-1">
                  {p.linha && (
                    <Badge variant="secondary" className="text-xs">
                      {p.linha}
                    </Badge>
                  )}
                  {p.entidades && p.entidades.length > 0 && (
                    <Badge variant="outline" className="text-xs">
                      {p.entidades[0].nome}
                    </Badge>
                  )}
                </div>
              </div>

              {renderPlayer(p)}

              {p.letra && (
                <div className="text-sm whitespace-pre-wrap text-muted-foreground border-t pt-2">
                  {p.letra}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}