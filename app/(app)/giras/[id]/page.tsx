import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, CalendarDays, Clock, MapPin, Users, Play, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function GiraDetalhesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  // Busca a gira
  const { data: gira } = await supabase
    .from("giras")
    .select(`
      *,
      orixas ( nome )
    `)
    .eq("id", id)
    .single()

  if (!gira) {
    redirect("/giras")
  }

  // Busca total de reservas confirmadas (pra saber se tem gente na fila)
  const { count: totalReservas } = await supabase
    .from("reservas")
    .select("*", { count: "exact", head: true })
    .eq("gira_id", gira.id)
    .eq("status", "confirmada")

  // Formata data
  const dataFormatada = new Date(gira.data + "T12:00:00").toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  })

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* CABEÇALHO */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link href="/giras">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{gira.titulo}</h1>
            <p className="text-sm text-muted-foreground">Detalhes da gira</p>
          </div>
        </div>

        {/* BOTÕES DE AÇÃO */}
        <div className="flex items-center gap-2">
          {/* 🆕 BOTÃO INICIAR FILA */}
          {gira.status === "aberta" && (
            <Button asChild className="bg-amber-600 hover:bg-amber-700">
              <Link href={`/fila/${gira.id}`}>
                <Play className="mr-2 h-4 w-4" /> Iniciar Fila
              </Link>
            </Button>
          )}

          <Button variant="outline" asChild>
            <Link href={`/giras/${gira.id}/editar`}>
              <Edit className="mr-2 h-4 w-4" /> Editar
            </Link>
          </Button>
        </div>
      </div>

      {/* CARD DE INFORMAÇÕES */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            Informações
            <Badge variant={gira.status === "aberta" ? "default" : "secondary"}>
              {gira.status.toUpperCase()}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Data:</span> {dataFormatada}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Horário:</span> {gira.hora_inicio.substring(0, 5)}
              {gira.hora_fim && ` às ${gira.hora_fim.substring(0, 5)}`}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Local:</span> {gira.local || "Não informado"}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Reservas:</span> {totalReservas || 0}
              {gira.capacidade_atendimentos && ` / ${gira.capacidade_atendimentos}`}
            </div>
          </div>

          {gira.observacoes && (
            <div className="border-t pt-4">
              <p className="text-sm font-medium mb-1">Observações:</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{gira.observacoes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}