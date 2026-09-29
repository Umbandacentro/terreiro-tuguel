"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Search,
  CalendarDays,
  MapPin,
  Clock,
  Users,
} from "lucide-react"
import { FormGira } from "./form-gira"

export type Gira = {
  id: string
  titulo: string
  data: string
  hora_inicio: string
  hora_fim: string | null
  local: string | null
  tipo: string | null
  status: string
  capacidade_atendimentos: number | null
  imagem_divulgacao_url: string | null
  observacoes: string | null
  orixa_id: string | null
  linhas_dedicadas: string[] | null
  orixas: { id: string; nome: string; imagem_url: string | null } | null
}

export type Orixa = {
  id: string
  nome: string
}

const CORES_STATUS: Record<string, string> = {
  planejada: "bg-gray-100 text-gray-800 border-gray-300",
  aberta: "bg-green-100 text-green-800 border-green-300",
  lotada: "bg-amber-100 text-amber-800 border-amber-300",
  realizada: "bg-blue-100 text-blue-800 border-blue-300",
  cancelada: "bg-red-100 text-red-800 border-red-300",
}

export function ListaGiras({
  girasIniciais,
  orixas,
}: {
  girasIniciais: Gira[]
  orixas: Orixa[]
}) {
  const [giras, setGiras] = useState<Gira[]>(girasIniciais)
  const [busca, setBusca] = useState("")
  const [filtroStatus, setFiltroStatus] = useState<string>("todas")
  const [modalAberto, setModalAberto] = useState(false)

  const filtradas = useMemo(() => {
    return giras.filter((g) => {
      if (filtroStatus !== "todas" && g.status !== filtroStatus) return false
      if (busca) {
        const b = busca.toLowerCase()
        return (
          g.titulo.toLowerCase().includes(b) ||
          (g.local?.toLowerCase().includes(b) ?? false) ||
          (g.orixas?.nome.toLowerCase().includes(b) ?? false) ||
          (g.linhas_dedicadas?.some((l) => l.toLowerCase().includes(b)) ??
            false)
        )
      }
      return true
    })
  }, [giras, busca, filtroStatus])

  function handleSalvo(nova: Gira, editando: boolean) {
    if (editando) {
      setGiras((prev) =>
        prev
          .map((g) => (g.id === nova.id ? nova : g))
          .sort((a, b) => b.data.localeCompare(a.data))
      )
    } else {
      setGiras((prev) =>
        [...prev, nova].sort((a, b) => b.data.localeCompare(a.data))
      )
    }
    setModalAberto(false)
  }

  function handleNovo() {
    setModalAberto(true)
  }

  function handleFechar() {
    setModalAberto(false)
  }

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-")
    const meses = [
      "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
      "Jul", "Ago", "Set", "Out", "Nov", "Dez",
    ]
    return `${dia}/${meses[parseInt(mes) - 1]}/${ano}`
  }

  function formatarHora(hora: string) {
    return hora.substring(0, 5)
  }

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título, local, orixá ou linha..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 h-11 text-base"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="flex-1 border rounded-md px-3 h-11 text-base bg-background"
          >
            <option value="todas">Todos</option>
            <option value="planejada">Planejada</option>
            <option value="aberta">Aberta</option>
            <option value="lotada">Lotada</option>
            <option value="realizada">Realizada</option>
            <option value="cancelada">Cancelada</option>
          </select>

          <Button onClick={handleNovo} className="h-11 shrink-0">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Nova gira</span>
            <span className="sm:hidden">Nova</span>
          </Button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtradas.length} {filtradas.length === 1 ? "gira" : "giras"}
      </div>

      {filtradas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {giras.length === 0
              ? "Nenhuma gira cadastrada ainda."
              : "Nenhuma gira encontrada com esses filtros."}
          </p>
          {giras.length === 0 && (
            <Button onClick={handleNovo} variant="outline" className="h-11">
              <Plus className="h-4 w-4 mr-2" />
              Criar primeira gira
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtradas.map((g) => (
            <Link
              key={g.id}
              href={`/giras/${g.id}`}
              className="border rounded-lg p-3 sm:p-4 flex gap-3 sm:gap-4 hover:bg-accent/50 transition-colors group cursor-pointer"
            >
              {/* Imagem */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-muted shrink-0 flex items-center justify-center">
                {g.imagem_divulgacao_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={g.imagem_divulgacao_url}
                    alt={g.titulo}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <CalendarDays className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground/30" />
                )}
              </div>

              {/* Conteúdo */}
              <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-sm sm:text-base leading-tight truncate">
                      {g.titulo}
                    </h3>
                    {g.orixas && (
                      <p className="text-xs sm:text-sm text-muted-foreground truncate">
                        Homenagem: <strong>{g.orixas.nome}</strong>
                      </p>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className={`${CORES_STATUS[g.status] ?? ""} border shrink-0 text-xs`}
                  >
                    {g.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    {formatarData(g.data)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    {formatarHora(g.hora_inicio)}
                    {g.hora_fim && ` - ${formatarHora(g.hora_fim)}`}
                  </span>
                  {g.local && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span className="truncate">{g.local}</span>
                    </span>
                  )}
                  {g.capacidade_atendimentos && (
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      {g.capacidade_atendimentos} vagas
                    </span>
                  )}
                </div>

                {(g.tipo ||
                  (g.linhas_dedicadas && g.linhas_dedicadas.length > 0)) && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {g.tipo && (
                      <Badge variant="secondary" className="text-xs">
                        {g.tipo}
                      </Badge>
                    )}
                    {g.linhas_dedicadas &&
                      g.linhas_dedicadas.slice(0, 2).map((l) => (
                        <Badge key={l} variant="outline" className="text-xs">
                          {l}
                        </Badge>
                      ))}
                    {g.linhas_dedicadas && g.linhas_dedicadas.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{g.linhas_dedicadas.length - 2}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      <FormGira
        aberto={modalAberto}
        onFechar={handleFechar}
        onSalvo={handleSalvo}
        giraParaEditar={null}
        orixas={orixas}
      />
    </div>
  )
}