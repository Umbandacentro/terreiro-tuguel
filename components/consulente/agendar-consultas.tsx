"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Clock, CalendarDays, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export function AgendarConsultas({ 
  agendamentosIniciais, 
  consulenteId, 
  terreiroNome 
}: { 
  agendamentosIniciais: any[], 
  consulenteId: string, 
  terreiroNome: string 
}) {
  const router = useRouter()
  const [dataSelecionada, setDataSelecionada] = useState<Date | undefined>(new Date())
  const [agendamentos, setAgendamentos] = useState(agendamentosIniciais)
  const [pending, setPending] = useState(false)

  // Filtra os agendamentos do dia selecionado que ainda estão livres (consulente_id nulo)
  const horariosDoDia = agendamentos.filter((ag) => {
    if (!dataSelecionada) return false
    const dataAgendamento = new Date(ag.data_hora_inicio)
    return (
      dataAgendamento.getDate() === dataSelecionada.getDate() &&
      dataAgendamento.getMonth() === dataSelecionada.getMonth() &&
      dataAgendamento.getFullYear() === dataSelecionada.getFullYear()
    )
  })

  // Dias que possuem pelo menos um horário livre para marcar no calendário
  const diasComVagas = agendamentos
    .filter(ag => ag.status === 'disponivel' || !ag.consulente_id)
    .map((ag) => new Date(ag.data_hora_inicio))

  async function handleAgendar(id: string, hora: string) {
    if (!confirm(`Deseja agendar seu atendimento para às ${hora}?`)) return
    setPending(true)

    const supabase = createClient()
    
    // Atualiza o agendamento com o ID do consulente
    const { error } = await supabase
      .from("agendamentos")
      .update({ 
        consulente_id: consulenteId,
        status: 'pendente'
      })
      .eq("id", id)

    if (error) {
      toast.error("Erro ao agendar: " + error.message)
      setPending(false)
      return
    }

    // Atualiza a tela localmente
    setAgendamentos((prev) => prev.map((a) => a.id === id ? { ...a, consulente_id: consulenteId, status: 'pendente' } : a))
    toast.success("Horário reservado com sucesso! Aguarde a confirmação do terreiro.")
    setPending(false)
    router.refresh() // Recarrega os dados do servidor
  }

  return (
    <div className="grid lg:grid-cols-2 gap-4 md:gap-6 items-start">
      
      {/* COLUNA 1: CALENDÁRIO */}
      <Card>
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-amber-600" /> Escolha uma data
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center px-2 py-2">
          <Calendar
            mode="single"
            selected={dataSelecionada}
            onSelect={setDataSelecionada}
            locale={ptBR}
            modifiers={{ comVagas: diasComVagas }}
            modifiersStyles={{
              comVagas: {
                fontWeight: "bold",
                color: "#ffffff",
                backgroundColor: "#d97706",
                borderRadius: "50%",
              },
            }}
            className="scale-90 sm:scale-100 origin-top"
          />
        </CardContent>
      </Card>

      {/* COLUNA 2: HORÁRIOS DISPONÍVEIS */}
      <Card className="min-h-[400px] lg:min-h-[500px] flex flex-col">
        <CardHeader className="py-3 px-4 border-b">
          <CardTitle className="text-base sm:text-lg">
            {dataSelecionada 
              ? format(dataSelecionada, "EEEE, d 'de' MMMM", { locale: ptBR }) 
              : "Selecione uma data"}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          
          {horariosDoDia.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm">
                Nenhum horário disponível para este dia.
              </p>
            </div>
          ) : (
            horariosDoDia.map((ag) => {
              const isLivre = !ag.consulente_id || ag.status === 'disponivel'
              const isMeu = ag.consulente_id === consulenteId
              
              return (
                <div key={ag.id} className={`flex flex-col p-3 border rounded-lg transition-colors gap-3 ${isLivre ? 'bg-white hover:border-amber-400 cursor-pointer shadow-sm' : 'bg-gray-50 opacity-80'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="bg-amber-100 text-amber-800 p-2 rounded-md">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">
                          {new Date(ag.data_hora_inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-xs font-medium text-amber-700">
                          {ag.tipos_atendimento?.nome || "Atendimento"}
                        </p>
                      </div>
                    </div>

                    {isLivre ? (
                      <Button 
                        size="sm" 
                        onClick={() => handleAgendar(ag.id, new Date(ag.data_hora_inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))}
                        disabled={pending}
                        className="bg-amber-600 hover:bg-amber-700 text-white"
                      >
                        Agendar
                      </Button>
                    ) : isMeu ? (
                      <div className="flex items-center gap-1 text-green-700 font-semibold text-sm bg-green-50 px-3 py-1 rounded-full">
                        <CheckCircle2 className="h-4 w-4" /> Agendado por você
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground bg-gray-200 px-3 py-1 rounded-full">Indisponível</span>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>
    </div>
  )
}