"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarPlus, CalendarCheck, Clock, Trash2 } from "lucide-react"
import { toast } from "sonner"

export function AgendarConsultas({ consulenteId, horariosVagos, meusAgendamentos }: any) {
  const [processando, setProcessando] = useState(false)

  function formatarData(dataIso: string) {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).format(new Date(dataIso))
  }

  // --- AGENDAR HORÁRIO ---
  async function handleAgendar(id: string) {
    if (!confirm("Confirmar agendamento para este horário?")) return
    
    setProcessando(true)
    const supabase = createClient()

    const { error } = await supabase
      .from("agendamentos")
      .update({ 
        consulente_id: consulenteId,
        status: "confirmado"
      })
      .eq("id", id)

    setProcessando(false)
    
    if (error) {
      return toast.error("Erro ao agendar. O horário pode já ter sido pego por outra pessoa.")
    }
    
    toast.success("Agendamento confirmado com sucesso!")
    window.location.reload()
  }

  // --- CANCELAR AGENDAMENTO ---
  async function handleCancelar(id: string) {
    if (!confirm("Deseja realmente cancelar este agendamento?")) return
    
    setProcessando(true)
    const supabase = createClient()

    // Ao cancelar, ele volta a ficar vago (remove o consulente e volta pra pendente)
    const { error } = await supabase
      .from("agendamentos")
      .update({ 
        consulente_id: null,
        status: "pendente"
      })
      .eq("id", id)

    setProcessando(false)
    
    if (error) return toast.error("Erro ao cancelar: " + error.message)
    
    toast.success("Agendamento cancelado.")
    window.location.reload()
  }

  return (
    <Tabs defaultValue="disponiveis" className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-6">
        <TabsTrigger value="disponiveis" className="gap-2"><CalendarPlus className="h-4 w-4" /> Horários Disponíveis</TabsTrigger>
        <TabsTrigger value="meus" className="gap-2"><CalendarCheck className="h-4 w-4" /> Meus Agendamentos</TabsTrigger>
      </TabsList>

      {/* ABA 1: HORÁRIOS VAGOS */}
      <TabsContent value="disponiveis">
        <Card>
          <CardHeader>
            <CardTitle>Próximos Horários</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {horariosVagos.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Nenhum horário aberto no momento. Fique de olho!
              </p>
            ) : (
              horariosVagos.map((h: any) => (
                <div key={h.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-semibold text-amber-800 capitalize">{formatarData(h.data_hora_inicio)}</p>
                    <p className="text-sm text-muted-foreground">{h.tipos_atendimento?.nome}</p>
                  </div>
                  <Button 
                    onClick={() => handleAgendar(h.id)} 
                    disabled={processando}
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    Agendar
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* ABA 2: MEUS AGENDAMENTOS */}
      <TabsContent value="meus">
        <Card>
          <CardHeader>
            <CardTitle>Seus Atendimentos Marcados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {meusAgendamentos.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Você ainda não tem atendimentos agendados.
              </p>
            ) : (
              meusAgendamentos.map((ag: any) => (
                <div key={ag.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-lg gap-3">
                  <div>
                    <p className="font-semibold capitalize">{formatarData(ag.data_hora_inicio)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-muted-foreground">{ag.tipos_atendimento?.nome}</p>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
                        {ag.status}
                      </span>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => handleCancelar(ag.id)}
                    disabled={processando}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Cancelar
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}