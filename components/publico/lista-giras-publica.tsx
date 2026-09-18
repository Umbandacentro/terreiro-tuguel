"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  CalendarDays,
  Clock,
  MapPin,
  Lock,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { cn } from "@/lib/utils"

type Gira = {
  id: string
  titulo: string
  data: string
  hora_inicio: string
  hora_fim: string | null
  local: string | null
  tipo: string | null
  status: string
  imagem_divulgacao_url: string | null
  capacidade_atendimentos: number | null
  linhas_dedicadas: string[] | null
  orixas: { id: string; nome: string; imagem_url: string | null } | null
}

const CORES_STATUS: Record<string, string> = {
  planejada: "bg-gray-100 text-gray-800 border-gray-300",
  aberta: "bg-green-100 text-green-800 border-green-300",
  lotada: "bg-amber-100 text-amber-800 border-amber-300",
  realizada: "bg-blue-100 text-blue-800 border-blue-300",
  cancelada: "bg-red-100 text-red-800 border-red-300",
}

export function ListaGirasPublica({
  girasAbertasIniciais,
  girasPassadasIniciais,
}: {
  girasAbertasIniciais: Gira[]
  girasPassadasIniciais: Gira[]
}) {
  const [busca, setBusca] = useState("")
  const [mostrarPassadas, setMostrarPassadas] = useState(false)

  const hoje = new Date().toISOString().split("T")[0]

  const girasAbertas = useMemo(() => {
    return girasAbertasIniciais.filter((g) => {
      if (!busca) return true
      const b = busca.toLowerCase()
      return (
        g.titulo.toLowerCase().includes(b) ||
        (g.local?.toLowerCase().includes(b) ?? false) ||
        (g.orixas?.nome.toLowerCase().includes(b) ?? false) ||
        (g.linhas_dedicadas?.some((l) => l.toLowerCase().includes(b)) ?? false)
      )
    })
  }, [girasAbertasIniciais, busca])

  const girasPassadas = useMemo(() => {
    return girasPassadasIniciais.filter((g) => {
      if (!busca) return true
      const b = busca.toLowerCase()
      return (
        g.titulo.toLowerCase().includes(b) ||
        (g.local?.toLowerCase().includes(b) ?? false) ||
        (g.orixas?.nome.toLowerCase().includes(b) ?? false)
      )
    })
  }, [girasPassadasIniciais, busca])

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-")
    const meses = [
      "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
      "Jul", "Ago", "Set", "Out", "Nov", "Dez",
    ]
    return `${dia}/${meses[parseInt(mes) - 1]}/${ano}`
  }

  function podeReservar(g: Gira) {
    if (g.status !== "aberta") return false
    return g.data >= hoje
  }

  function CardGira({ g, destaque = false }: { g: Gira; destaque?: boolean }) {
    const reservavel = podeReservar(g)
    return (
      <Link
        href={`/gira/${g.id}`}
        className={cn(
          "border rounded-lg overflow-hidden bg-card group transition-all flex flex-col",
          destaque && reservavel
            ? "hover:shadow-lg hover:border-green-500 border-green-200"
            : "hover:shadow-md",
          "cursor-pointer"
        )}
      >
        {/* Imagem grande */}
        {g.imagem_divulgacao_url ? (
          <div className="bg-muted relative h-[420px] overflow-hidden flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={g.imagem_divulgacao_url}
              alt={g.titulo}
              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
            />
            {reservavel && destaque && (
              <Badge className="absolute top-2 left-2 bg-green-600 text-white text-xs">
                Reserve sua senha
              </Badge>
            )}
          </div>
        ) : (
          <div className="h-[200px] bg-muted flex items-center justify-center relative">
            <CalendarDays className="h-12 w-12 text-muted-foreground/30" />
            {reservavel && destaque && (
              <Badge className="absolute top-2 left-2 bg-green-600 text-white text-xs">
                Reserve sua senha
              </Badge>
            )}
          </div>
        )}

        {/* Conteúdo compacto */}
        <div className="p-3 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm leading-tight">{g.titulo}</h3>
            <Badge
              variant="outline"
              className={cn(
                "border shrink-0 text-[10px] px-1.5 py-0",
                CORES_STATUS[g.status]
              )}
            >
              {g.status}
            </Badge>
          </div>

          {g.orixas && (
            <p className="text-xs text-muted-foreground">
              Homenagem: <strong>{g.orixas.nome}</strong>
            </p>
          )}

          <div className="space-y-0.5 text-xs text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <CalendarDays className="h-3 w-3" />
              {formatarData(g.data)}
            </p>
            <p className="flex items-center gap-1.5">
              <Clock className="h-3 w-3" />
              {g.hora_inicio.substring(0, 5)}
              {g.hora_fim && ` - ${g.hora_fim.substring(0, 5)}`}
            </p>
            {g.local && (
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3" />
                {g.local}
              </p>
            )}
          </div>

          {g.linhas_dedicadas && g.linhas_dedicadas.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {g.linhas_dedicadas.map((l) => (
                <Badge
                  key={l}
                  variant="outline"
                  className="text-[10px] px-1.5 py-0"
                >
                  {l}
                </Badge>
              ))}
            </div>
          )}

          {!reservavel && (
            <div className="text-xs text-muted-foreground flex items-center gap-2 pt-1">
              <Lock className="h-3 w-3" />
              {g.status === "realizada"
                ? "Gira já realizada"
                : g.status === "cancelada"
                ? "Gira cancelada"
                : g.status === "lotada"
                ? "Gira lotada"
                : "Reservas encerradas"}
            </div>
          )}
        </div>
      </Link>
    )
  }

  const umaAberta = girasAbertas.length === 1

  return (
    <div className="space-y-3">
      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por título, orixá, linha ou local..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* GIRAS ABERTAS */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold">Próximas Giras</h2>
          <Badge className="bg-green-600 text-white text-xs">
            {girasAbertas.length} aberta{girasAbertas.length !== 1 ? "s" : ""}
          </Badge>
        </div>

        {girasAbertas.length === 0 ? (
          <div className="border rounded-lg p-6 text-center space-y-2">
            <CalendarDays className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {busca
                ? "Nenhuma gira aberta encontrada com essa busca."
                : "Nenhuma gira com inscrições abertas no momento."}
            </p>
          </div>
        ) : umaAberta ? (
          <div className="max-w-sm mx-auto">
            <CardGira g={girasAbertas[0]} destaque />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {girasAbertas.map((g) => (
              <CardGira key={g.id} g={g} destaque />
            ))}
          </div>
        )}
      </div>

      {/* GIRAS PASSADAS */}
      <div className="border-t pt-3 space-y-2">
        <button
          type="button"
          onClick={() => setMostrarPassadas(!mostrarPassadas)}
          className="flex items-center justify-between w-full group"
        >
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-left">Giras Anteriores</h2>
            <Badge variant="outline" className="text-xs">
              últimas {girasPassadas.length}
            </Badge>
          </div>
          <div className="text-muted-foreground group-hover:text-foreground transition-colors">
            {mostrarPassadas ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </div>
        </button>

        {mostrarPassadas && (
          <>
            {girasPassadas.length === 0 ? (
              <div className="border rounded-lg p-4 text-center">
                <p className="text-xs text-muted-foreground">
                  {busca
                    ? "Nenhuma gira passada encontrada."
                    : "Nenhuma gira realizada ainda."}
                </p>
              </div>
            ) : (
              <div
                className={cn(
                  girasPassadas.length === 1
                    ? "max-w-sm mx-auto"
                    : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
                )}
              >
                {girasPassadas.map((g) => (
                  <CardGira key={g.id} g={g} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}