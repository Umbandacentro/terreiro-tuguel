"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Lock,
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

type Periodo = "30dias" | "3meses" | "6meses" | "tudo"

export function ListaGirasPublica({
  girasIniciais,
}: {
  girasIniciais: Gira[]
}) {
  const [periodo, setPeriodo] = useState<Periodo>("30dias")

  const girasFiltradas = useMemo(() => {
    if (periodo === "tudo") return girasIniciais

    const hoje = new Date()
    const limite = new Date()
    if (periodo === "30dias") limite.setDate(hoje.getDate() - 30)
    if (periodo === "3meses") limite.setMonth(hoje.getMonth() - 3)
    if (periodo === "6meses") limite.setMonth(hoje.getMonth() - 6)

    const limiteISO = limite.toISOString().split("T")[0]
    return girasIniciais.filter((g) => g.data >= limiteISO)
  }, [girasIniciais, periodo])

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
    const hoje = new Date().toISOString().split("T")[0]
    return g.data >= hoje
  }

  return (
    <div className="space-y-4">
      {/* Filtro de período */}
      <div className="flex flex-wrap gap-2 justify-center">
        {(
          [
            { valor: "30dias", label: "Últimos 30 dias" },
            { valor: "3meses", label: "Últimos 3 meses" },
            { valor: "6meses", label: "Últimos 6 meses" },
            { valor: "tudo", label: "Tudo" },
          ] as { valor: Periodo; label: string }[]
        ).map((p) => (
          <Button
            key={p.valor}
            variant={periodo === p.valor ? "default" : "outline"}
            size="sm"
            onClick={() => setPeriodo(p.valor)}
          >
            {p.label}
          </Button>
        ))}
      </div>

      <div className="text-sm text-muted-foreground text-center">
        {girasFiltradas.length}{" "}
        {girasFiltradas.length === 1 ? "gira" : "giras"}
      </div>

      {girasFiltradas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Nenhuma gira no período selecionado.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {girasFiltradas.map((g) => {
            const reservavel = podeReservar(g)
            return (
              <Link
                key={g.id}
                href={`/gira/${g.id}`}
                className={cn(
                  "border rounded-lg overflow-hidden bg-card group transition-all flex flex-col",
                  reservavel
                    ? "hover:shadow-md hover:border-primary cursor-pointer"
                    : "hover:bg-accent/30 cursor-pointer"
                )}
              >
                {g.imagem_divulgacao_url ? (
                  <div className="aspect-video bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={g.imagem_divulgacao_url}
                      alt={g.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                ) : (
                  <div className="aspect-video bg-muted flex items-center justify-center">
                    <CalendarDays className="h-12 w-12 text-muted-foreground/30" />
                  </div>
                )}

                <div className="p-4 space-y-2 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{g.titulo}</h3>
                    <Badge
                      variant="outline"
                      className={cn(
                        "border shrink-0 text-xs",
                        CORES_STATUS[g.status]
                      )}
                    >
                      {g.status}
                    </Badge>
                  </div>

                  {g.orixas && (
                    <p className="text-sm text-muted-foreground">
                      Homenagem: <strong>{g.orixas.nome}</strong>
                    </p>
                  )}

                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatarData(g.data)}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5" />
                      {g.hora_inicio.substring(0, 5)}
                      {g.hora_fim && ` - ${g.hora_fim.substring(0, 5)}`}
                    </p>
                    {g.local && (
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5" />
                        {g.local}
                      </p>
                    )}
                  </div>

                  {g.linhas_dedicadas && g.linhas_dedicadas.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {g.linhas_dedicadas.map((l) => (
                        <Badge key={l} variant="outline" className="text-xs">
                          {l}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 mt-auto">
                    {reservavel ? (
                      <div className="text-sm font-medium text-green-600 flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Clique para reservar
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        {g.status === "realizada"
                          ? "Gira já realizada"
                          : "Reservas encerradas"}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}