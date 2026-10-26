"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  CalendarPlus,
  MapPin,
  Users,
  CheckCircle2,
  Star,
  Loader2,
  AlertCircle,
  Ticket,
} from "lucide-react"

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
  orixa_id: string | null
  terreiro_id?: string | null
  orixas: { id: string; nome: string; imagem_url: string | null } | null
}

type Reserva = {
  id: string
  numero: number | null
  gira_id: string
  status: string
  horario: string | null
}

export function ListaReservar({
  consulenteId,
  prioridade,
  girasIniciais,
  minhasReservasIniciais,
  todasReservas,
  enderecoTerreiro, // 🆕 Recebendo a prop
}: {
  consulenteId: string
  prioridade: boolean
  girasIniciais: Gira[]
  minhasReservasIniciais: Reserva[]
  todasReservas: { gira_id: string; status: string }[]
  enderecoTerreiro: string | null // 🆕 Tipagem
}) {
  const [minhasReservas, setMinhasReservas] = useState(minhasReservasIniciais)
  const [giraSelecionada, setGiraSelecionada] = useState<Gira | null>(null)
  const [processando, setProcessando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState<{ numero: number } | null>(null)

  const router = useRouter()

  function minhaReserva(giraId: string): Reserva | null {
    return (
      minhasReservas.find(
        (r) => r.gira_id === giraId && r.status !== "cancelada"
      ) ?? null
    )
  }

  function vagasPreenchidas(giraId: string): number {
    return todasReservas.filter(
      (r) => r.gira_id === giraId && r.status !== "cancelada"
    ).length
  }

  async function handleReservar() {
    if (!giraSelecionada) return

    setProcessando(true)
    setErro(null)

    const supabase = createClient()

    let terreiroId = giraSelecionada.terreiro_id
    if (!terreiroId) {
      const { data: giraData } = await supabase
        .from("giras")
        .select("terreiro_id")
        .eq("id", giraSelecionada.id)
        .single()
      terreiroId = giraData?.terreiro_id
    }

    const { data: nova, error } = await supabase
      .from("reservas")
      .insert({
        gira_id: giraSelecionada.id,
        consulente_id: consulenteId,
        terreiro_id: terreiroId,
        status: "confirmada",
      })
      .select()
      .single()

    setProcessando(false)

    if (error) {
      setErro(error.message)
      return
    }

    setSucesso({ numero: nova.numero ?? 0 })
    setMinhasReservas([...minhasReservas, nova as Reserva])
    setGiraSelecionada(null)
    router.refresh()
  }

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-")
    const meses = [
      "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
      "Jul", "Ago", "Set", "Out", "Nov", "Dez",
    ]
    return `${dia}/${meses[parseInt(mes) - 1]}/${ano}`
  }

  return (
    <div className="space-y-4">
      {prioridade && (
        <div className="rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3 flex items-start gap-2">
          <Star className="h-4 w-4 text-amber-600 mt-0.5 shrink-0 fill-amber-500" />
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Você tem <strong>prioridade</strong> na fila de atendimento.
          </p>
        </div>
      )}

      {girasIniciais.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <CalendarPlus className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Nenhuma gira com reservas abertas no momento.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {girasIniciais.map((g) => {
            const reserva = minhaReserva(g.id)
            const vagas = vagasPreenchidas(g.id)
            const cheia =
              g.capacidade_atendimentos !== null &&
              vagas >= g.capacidade_atendimentos

            return (
              <Card key={g.id} className="overflow-hidden flex flex-col">
                <div className="relative aspect-[16/9] bg-muted">
                  {g.imagem_divulgacao_url ? (
                    <img
                      src={g.imagem_divulgacao_url}
                      alt={g.titulo}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full">
                      <CalendarPlus className="h-10 w-10 text-muted-foreground/30" />
                    </div>
                  )}
                  
                  {/* Selo de Reserva no Topo */}
                  {!reserva && !cheia && (
                    <button
                      onClick={() => setGiraSelecionada(g)}
                      className="absolute top-2 left-2 bg-green-600 hover:bg-green-700 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md transition-colors flex items-center gap-1"
                    >
                      <CalendarPlus className="h-3 w-3" /> Reserve
                    </button>
                  )}

                  {/* Selo de Senha no Topo (azul) */}
                  {reserva && (
                    <div className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md flex items-center gap-1">
                      <Ticket className="h-3 w-3" /> Senha {reserva.numero?.toString().padStart(3, "0")}
                    </div>
                  )}
                  {cheia && !reserva && (
                    <div className="absolute top-2 left-2 bg-zinc-600 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md">
                      Lotada
                    </div>
                  )}
                </div>

                <CardHeader className="p-3 pb-1">
                  <CardTitle className="text-sm leading-tight line-clamp-1">{g.titulo}</CardTitle>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {g.tipo && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        {g.tipo}
                      </Badge>
                    )}
                    {g.orixas && (
                      <Badge variant="default" className="text-[10px] px-1.5 py-0">
                        {g.orixas.nome}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="p-3 pt-1 space-y-1 text-xs text-muted-foreground flex-1 flex flex-col">
                  {/* Data e Hora na mesma linha */}
                  <p className="flex items-center gap-1.5">
                    <CalendarPlus className="h-3 w-3 shrink-0" />
                    {formatarData(g.data)} · {g.hora_inicio.substring(0, 5)}
                  </p>
                  
                  {/* 🆕 Local com link para o Google Maps usando o endereço do terreiro */}
                  {(enderecoTerreiro || g.local) && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoTerreiro || g.local || "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 truncate hover:text-amber-600 hover:underline transition-colors"
                      title="Abrir no Google Maps"
                    >
                      <MapPin className="h-3 w-3 shrink-0 text-amber-600" />
                      {g.local || enderecoTerreiro}
                    </a>
                  )}
                  
                  {/* Vagas */}
                  {g.capacidade_atendimentos && (
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3 w-3 shrink-0" />
                      {vagas} / {g.capacidade_atendimentos} vagas
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal de confirmação */}
      <Dialog
        open={!!giraSelecionada && !sucesso}
        onOpenChange={(open) => {
          if (!open) {
            setGiraSelecionada(null)
            setErro(null)
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar reserva</DialogTitle>
            <DialogDescription>
              Você vai reservar um horário para esta gira
            </DialogDescription>
          </DialogHeader>

          {giraSelecionada && (
            <div className="space-y-3 text-sm">
              <div className="border rounded-lg p-3 space-y-1">
                <p className="font-medium">{giraSelecionada.titulo}</p>
                <p className="text-muted-foreground">
                  {formatarData(giraSelecionada.data)} às{" "}
                  {giraSelecionada.hora_inicio.substring(0, 5)}
                </p>
              </div>
            </div>
          )}

          {erro && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              {erro}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setGiraSelecionada(null)}
              disabled={processando}
            >
              Cancelar
            </Button>
            <Button onClick={handleReservar} disabled={processando} className="bg-green-600 hover:bg-green-700">
              {processando && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Confirmar reserva
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de sucesso */}
      <Dialog open={!!sucesso} onOpenChange={() => setSucesso(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              Reserva confirmada!
            </DialogTitle>
          </DialogHeader>

          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-2">
              Sua senha de atendimento é
            </p>
            <p className="text-5xl font-bold font-mono text-primary">
              {sucesso?.numero.toString().padStart(3, "0")}
            </p>
          </div>

          <DialogFooter>
            <Button onClick={() => setSucesso(null)} className="w-full bg-green-600 hover:bg-green-700">
              Entendi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}