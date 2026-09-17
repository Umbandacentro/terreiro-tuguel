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
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  Star,
  Loader2,
  AlertCircle,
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
}: {
  consulenteId: string
  prioridade: boolean
  girasIniciais: Gira[]
  minhasReservasIniciais: Reserva[]
  todasReservas: { gira_id: string; status: string }[]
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

    const { data: nova, error } = await supabase
      .from("reservas")
      .insert({
        gira_id: giraSelecionada.id,
        consulente_id: consulenteId,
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
          <p className="text-sm text-muted-foreground">
            Volte em breve para ver as próximas giras.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {girasIniciais.map((g) => {
            const reserva = minhaReserva(g.id)
            const vagas = vagasPreenchidas(g.id)
            const cheia =
              g.capacidade_atendimentos !== null &&
              vagas >= g.capacidade_atendimentos

            return (
              <Card key={g.id} className="overflow-hidden flex flex-col">
                {g.imagem_divulgacao_url ? (
                  <div className="aspect-video bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={g.imagem_divulgacao_url}
                      alt={g.titulo}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-video bg-muted flex items-center justify-center">
                    <CalendarPlus className="h-12 w-12 text-muted-foreground/30" />
                  </div>
                )}
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{g.titulo}</CardTitle>
                  <div className="flex flex-wrap gap-1">
                    {g.tipo && (
                      <Badge variant="secondary" className="text-xs">
                        {g.tipo}
                      </Badge>
                    )}
                    {g.orixas && (
                      <Badge variant="default" className="text-xs">
                        {g.orixas.nome}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground flex-1 flex flex-col">
                  <p className="flex items-center gap-2">
                    <CalendarPlus className="h-4 w-4" />
                    {formatarData(g.data)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {g.hora_inicio.substring(0, 5)}
                    {g.hora_fim && ` - ${g.hora_fim.substring(0, 5)}`}
                  </p>
                  {g.local && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {g.local}
                    </p>
                  )}
                  {g.capacidade_atendimentos && (
                    <p className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {vagas} de {g.capacidade_atendimentos} vagas
                    </p>
                  )}

                  <div className="pt-2 mt-auto">
                    {reserva ? (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-sm font-medium">
                          Reserva nº{" "}
                          {reserva.numero?.toString().padStart(3, "0")}
                        </span>
                      </div>
                    ) : cheia ? (
                      <Badge variant="outline" className="text-xs">
                        Lotada
                      </Badge>
                    ) : (
                      <Button
                        className="w-full"
                        onClick={() => setGiraSelecionada(g)}
                      >
                        Reservar
                      </Button>
                    )}
                  </div>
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
                {giraSelecionada.local && (
                  <p className="text-muted-foreground">
                    {giraSelecionada.local}
                  </p>
                )}
              </div>

              <p className="text-muted-foreground">
                Após confirmar, você receberá um número de reserva.
              </p>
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
            <Button onClick={handleReservar} disabled={processando}>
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
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Reserva confirmada!
            </DialogTitle>
          </DialogHeader>

          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-2">
              Seu número de reserva é
            </p>
            <p className="text-5xl font-bold font-mono text-primary">
              {sucesso?.numero.toString().padStart(3, "0")}
            </p>
          </div>

          <DialogFooter>
            <Button onClick={() => setSucesso(null)} className="w-full">
              Entendi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}