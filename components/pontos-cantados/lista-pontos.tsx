"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  Search,
  Music,
  MoreVertical,
  Pencil,
  Trash2,
  Power,
  Headphones,
  PlayCircle,
  Cloud,
  ExternalLink,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import {
  deletarImagem,
  pathFromUrl,
  formatarDuracao,
  detectarFonteAudio,
  urlEmbedYoutube,
  urlEmbedSoundcloud,
  type FonteAudio,
} from "@/lib/storage"
import { FormPonto } from "./form-ponto"
import { cn } from "@/lib/utils"

export type Ponto = {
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

export type Entidade = {
  id: string
  nome: string
  linha: string | null
}

export function ListaPontos({
  pontosIniciais,
  entidades,
  linhasDisponiveis,
}: {
  pontosIniciais: Ponto[]
  entidades: Entidade[]
  linhasDisponiveis: string[]
}) {
  const [pontos, setPontos] = useState<Ponto[]>(pontosIniciais)
  const [busca, setBusca] = useState("")
  const [filtroStatus, setFiltroStatus] = useState<
    "ativos" | "inativos" | "todos"
  >("ativos")
  const [filtroLinha, setFiltroLinha] = useState<string>("todas")
  const [modalAberto, setModalAberto] = useState(false)
  const [pontoEditando, setPontoEditando] = useState<Ponto | null>(null)

  const todasLinhas = useMemo(() => {
    const set = new Set<string>(linhasDisponiveis)
    pontos.forEach((p) => {
      if (p.linha) set.add(p.linha)
    })
    return Array.from(set).sort()
  }, [linhasDisponiveis, pontos])

  const filtrados = useMemo(() => {
    return pontos.filter((p) => {
      if (filtroStatus === "ativos" && !p.ativo) return false
      if (filtroStatus === "inativos" && p.ativo) return false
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
  }, [pontos, busca, filtroStatus, filtroLinha])

  function handleSalvo(novo: Ponto, editando: boolean) {
    if (editando) {
      setPontos((prev) =>
        prev
          .map((p) => (p.id === novo.id ? novo : p))
          .sort((a, b) => a.titulo.localeCompare(b.titulo))
      )
    } else {
      setPontos((prev) =>
        [...prev, novo].sort((a, b) => a.titulo.localeCompare(b.titulo))
      )
    }
    setModalAberto(false)
    setPontoEditando(null)
  }

  function handleEditar(p: Ponto) {
    setPontoEditando(p)
    setModalAberto(true)
  }

  function handleNovo() {
    setPontoEditando(null)
    setModalAberto(true)
  }

  function handleFechar() {
    setModalAberto(false)
    setPontoEditando(null)
  }

  async function handleToggleAtivo(p: Ponto) {
    const supabase = createClient()
    const { error } = await supabase
      .from("pontos_cantados")
      .update({ ativo: !p.ativo })
      .eq("id", p.id)

    if (!error) {
      setPontos((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, ativo: !x.ativo } : x))
      )
    }
  }

  async function handleDeletar(p: Ponto) {
    if (
      !confirm(`DELETAR permanentemente "${p.titulo}"?\n\nNão pode ser desfeito.`)
    )
      return

    const supabase = createClient()

    const fonte =
      (p.fonte_audio as FonteAudio) || detectarFonteAudio(p.audio_url ?? "")
    if (fonte === "upload" && p.audio_url) {
      const path = pathFromUrl(p.audio_url)
      if (path) await deletarImagem(path)
    }

    const { error } = await supabase
      .from("pontos_cantados")
      .delete()
      .eq("id", p.id)

    if (error) {
      alert("Erro ao deletar: " + error.message)
      return
    }

    setPontos((prev) => prev.filter((x) => x.id !== p.id))
  }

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
      if (!embedUrl) {
        return (
          <a
            href={p.audio_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:underline flex items-center gap-1"
          >
            <PlayCircle className="h-3 w-3" />
            Assistir no YouTube
            <ExternalLink className="h-3 w-3" />
          </a>
        )
      }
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
      if (!embedUrl) {
        return (
          <a
            href={p.audio_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-orange-600 hover:underline flex items-center gap-1"
          >
            <Cloud className="h-3 w-3" />
            Ouvir no SoundCloud
            <ExternalLink className="h-3 w-3" />
          </a>
        )
      }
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
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-1 gap-2 max-w-2xl flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título, letra, linha ou entidade..."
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
            {todasLinhas.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <select
            value={filtroStatus}
            onChange={(e) =>
              setFiltroStatus(e.target.value as typeof filtroStatus)
            }
            className="border rounded-md px-3 text-sm bg-background"
          >
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
            <option value="todos">Todos</option>
          </select>
        </div>

        <Button onClick={handleNovo}>
          <Plus className="h-4 w-4 mr-2" />
          Novo ponto
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length} {filtrados.length === 1 ? "ponto" : "pontos"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <Music className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {pontos.length === 0
              ? "Nenhum ponto cadastrado ainda."
              : "Nenhum ponto encontrado com esses filtros."}
          </p>
          {pontos.length === 0 && (
            <Button onClick={handleNovo} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeiro ponto
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtrados.map((p) => (
            <div
              key={p.id}
              className={cn(
                "border rounded-lg p-4 space-y-3 bg-card",
                !p.ativo && "opacity-60"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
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
                    {!p.ativo && (
                      <Badge variant="outline" className="text-xs">
                        Inativo
                      </Badge>
                    )}
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEditar(p)}>
                      <Pencil className="h-4 w-4 mr-2" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleToggleAtivo(p)}>
                      <Power className="h-4 w-4 mr-2" />
                      {p.ativo ? "Desativar" : "Reativar"}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleDeletar(p)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Deletar permanentemente
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {renderPlayer(p)}

              {p.letra && (
                <div className="text-sm whitespace-pre-wrap line-clamp-4 text-muted-foreground border-t pt-2">
                  {p.letra}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <FormPonto
        aberto={modalAberto}
        onFechar={handleFechar}
        onSalvo={handleSalvo}
        pontoParaEditar={pontoEditando}
        entidades={entidades}
        linhasDisponiveis={todasLinhas}
      />
    </div>
  )
}