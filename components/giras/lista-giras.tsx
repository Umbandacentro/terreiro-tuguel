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
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-1 gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título, local, orixá ou linha..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-9"
            />
          </div>
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="border rounded-md px-3 text-sm bg-background"
          >
            <option value="todas">Todos</option>
            <option value="planejada">Planejada</option>
            <option value="aberta">Aberta</option>
            <option value="lotada">Lotada</option>
            <option value="realizada">Realizada</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>

        <Button onClick={handleNovo}>
          <Plus className="h-4 w-4 mr-2" />
          Nova gira
        </Button>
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
            <Button onClick={handleNovo} variant="outline">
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
              className="border rounded-lg p-4 flex gap-4 hover:bg-accent/50 transition-colors group cursor-pointer"
            >
              {/* Imagem de divulgação */}
              <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted shrink-0 flex items-center justify-center">
                {g.imagem_divulgacao_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={g.imagem_divulgacao_url}
                    alt={g.titulo}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <CalendarDays className="h-10 w-10 text-muted-foreground/30" />
                )}
              </div>

              {/* Conteúdo */}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{g.titulo}</h3>
                    {g.orixas && (
                      <p className="text-sm text-muted-foreground">
                        Homenagem: <strong>{g.orixas.nome}</strong>
                      </p>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className={`${CORES_STATUS[g.status] ?? ""} border shrink-0`}
                  >
                    {g.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {formatarData(g.data)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatarHora(g.hora_inicio)}
                    {g.hora_fim && ` - ${formatarHora(g.hora_fim)}`}
                  </span>
                  {g.local && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {g.local}
                    </span>
                  )}
                  {g.capacidade_atendimentos && (
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {g.capacidade_atendimentos} vagas
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1">
                  {g.tipo && (
                    <Badge variant="secondary" className="text-xs">
                      {g.tipo}
                    </Badge>
                  )}
                  {g.linhas_dedicadas && g.linhas_dedicadas.length > 0 && (
                    <>
                      {g.linhas_dedicadas.map((l) => (
                        <Badge key={l} variant="outline" className="text-xs">
                          {l}
                        </Badge>
                      ))}
                    </>
                  )}
                </div>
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