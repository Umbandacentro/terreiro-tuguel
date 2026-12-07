import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Play, Image as ImageIcon, Users, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { GiraStatsClient } from "./client"
import { BotaoEditarGira } from "./client-edit"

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

  const { data: gira } = await supabase
    .from("giras")
    .select(`*, orixas ( nome )`)
    .eq("id", id)
    .single()

  if (!gira) redirect("/giras")

  const { data: orixas } = await supabase
    .from("orixas")
    .select("id, nome")
    .eq("ativo", true)
    .order("nome")

  const { data: reservas } = await supabase
    .from("reservas")
    .select(`id, numero, status, consulentes ( nome )`)
    .eq("gira_id", gira.id)
    .order("numero")

  const reservasFeitas = reservas?.filter(r => r.status === "confirmada") || []
  const atendidos = reservas?.filter(r => r.status === "atendeu") || []

  const { data: mediuns } = await supabase
    .from("membros")
    .select("id, nome")
    .eq("terreiro_id", gira.terreiro_id)
    .eq("pode_incorporar", true)
    .eq("ativo", true)
    .order("nome")

  const dataFormatada = new Date(gira.data + "T12:00:00").toLocaleDateString("pt-BR", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  })

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* CABEÇALHO */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link href="/giras"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{gira.titulo}</h1>
            <p className="text-sm text-muted-foreground">Detalhes da gira</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {gira.status === "aberta" && (
            <Button asChild className="bg-amber-600 hover:bg-amber-700">
              <Link href={`/fila/${gira.id}`}><Play className="mr-2 h-4 w-4" /> Iniciar Fila</Link>
            </Button>
          )}
          
          <BotaoEditarGira gira={gira} orixas={orixas || []} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* COLUNA ESQUERDA */}
        <div className="md:col-span-1 space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-square bg-muted flex items-center justify-center relative">
              {gira.imagem_divulgacao_url ? (
                <img src={gira.imagem_divulgacao_url} alt={gira.titulo} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-muted-foreground/50">
                  <ImageIcon className="h-10 w-10 mb-2" />
                  <span className="text-sm">Sem imagem</span>
                </div>
              )}
            </div>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">{dataFormatada}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span>{gira.hora_inicio.substring(0, 5)} {gira.hora_fim && `às ${gira.hora_fim.substring(0, 5)}`}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span>{gira.local || "Não informado"}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* COLUNA DIREITA */}
        <div className="md:col-span-2 space-y-6">
          
          <GiraStatsClient
            totalReservas={reservasFeitas.length}
            totalAtendidos={atendidos.length}
            capacidade={gira.capacidade_atendimentos}
            mediuns={mediuns || []}
            reservasFeitas={reservasFeitas as any}
            atendidos={atendidos as any}
          />

          {/* 🆕 BOTÃO PARA GERENCIAR A ESCALA */}
          <Card className="border-amber-200 bg-amber-50/30">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-amber-100 p-2 rounded-full">
                  <Users className="h-6 w-6 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Escala da Gira</h3>
                  <p className="text-sm text-muted-foreground">Gerencie os médiuns, cambones e apoios.</p>
                </div>
              </div>
              <Button asChild className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 h-11 px-6">
                <Link href={`/giras/${gira.id}/escala`}>
                  <Settings className="mr-2 h-4 w-4" /> Gerenciar Escala
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* DETALHES DA GIRA */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                Informações Gerais
                <Badge variant={gira.status === "aberta" ? "default" : "secondary"}>
                  {gira.status.toUpperCase()}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {gira.tipo && (
                  <div>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">Tipo</p>
                    <p className="text-sm font-medium">{gira.tipo}</p>
                  </div>
                )}
                {gira.orixas && (
                  <div>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">Homenagem</p>
                    <p className="text-sm font-medium">{gira.orixas.nome}</p>
                  </div>
                )}
                {gira.linhas_dedicadas && gira.linhas_dedicadas.length > 0 && (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">Linhas Dedicadas</p>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {gira.linhas_dedicadas.map((l: string) => (
                        <Badge key={l} variant="outline">{l}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {gira.observacoes && (
                <div className="border-t pt-4 mt-4">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">Observações</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">{gira.observacoes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}