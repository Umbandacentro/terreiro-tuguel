"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Clock, User, MessageCircle, Check, X, Trash2 } from "lucide-react"
import { toast } from "sonner"

export function AgendaCalendario({ agendamentosIniciais, terreiroNome }: { agendamentosIniciais: any[], terreiroNome: string }) {
  const [dataSelecionada, setDataSelecionada] = useState<Date | undefined>(new Date())
  const [agendamentos, setAgendamentos] = useState(agendamentosIniciais)

  // Filtra os agendamentos do dia selecionado
  const agendamentosDoDia = agendamentos.filter((ag) => {
    if (!dataSelecionada) return false
    const dataAgendamento = new Date(ag.data_hora_inicio)
    return (
      dataAgendamento.getDate() === dataSelecionada.getDate() &&
      dataAgendamento.getMonth() === dataSelecionada.getMonth() &&
      dataAgendamento.getFullYear() === dataSelecionada.getFullYear()
    )
  })

  const diasComAgendamento = agendamentos.map((ag) => new Date(ag.data_hora_inicio))

  function formatarData(dataIso: string) {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).format(new Date(dataIso)).replace(',', ' às')
  }

  // --- MUDAR STATUS DIRETO PELO CALENDÁRIO ---
  async function handleMudarStatus(id: string, novoStatus: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from("agendamentos")
      .update({ status: novoStatus })
      .eq("id", id)

    if (error) return toast.error("Erro: " + error.message)
    
    setAgendamentos((prev) => prev.map((a) => a.id === id ? { ...a, status: novoStatus } : a))
    toast.success(`Status alterado!`)
  }

  // --- EXCLUIR DIRETO PELO CALENDÁRIO ---
  async function handleExcluir(id: string) {
    if (!confirm("Excluir este agendamento?")) return
    
    const supabase = createClient()
    const { error } = await supabase.from("agendamentos").delete().eq("id", id)

    if (error) return toast.error("Erro ao excluir: " + error.message)
    
    setAgendamentos((prev) => prev.filter((a) => a.id !== id))
    toast.success("Agendamento excluído!")
  }

  function enviarWhatsApp(telefone: string, nome: string, tipo: string, dataHora: string) {
    const dataFormatada = formatarData(dataHora)
    const texto = encodeURIComponent(
      `Olá ${nome}, passando para confirmar seu ${tipo} no ${terreiroNome} para o dia ${dataFormatada}.\n\n` +
      `Para confirmar, basta responder:\n\n` +
      `*[ 1 ] SIM*, estarei presente\n` +
      `*[ 2 ] NÃO*, não poderei ir\n\n` +
      `Atenciosamente,\n${terreiroNome}`
    )
    window.open(`https://wa.me/55${telefone.replace(/\D/g, "")}?text=${texto}`, "_blank")
  }

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      {/* COLUNA 1: CALENDÁRIO */}
      <Card>
        <CardHeader>
          <CardTitle>Selecione um dia</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center p-4">
          <Calendar
            mode="single"
            selected={dataSelecionada}
            onSelect={setDataSelecionada}
            locale={ptBR}
            modifiers={{
              comAgendamento: diasComAgendamento,
            }}
            modifiersStyles={{
              comAgendamento: {
                fontWeight: "bold",
                color: "#ffffff",
                backgroundColor: "#d97706",
                borderRadius: "50%",
              },
            }}
          />
        </CardContent>
      </Card>

      {/* COLUNA 2: LISTA DO DIA COM AÇÕES */}
      <Card className="min-h-[500px] flex flex-col">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-lg">
            {dataSelecionada 
              ? format(dataSelecionada, "EEEE, d 'de' MMMM", { locale: ptBR }) 
              : "Selecione uma data"}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
          {agendamentosDoDia.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">
              Nenhum atendimento marcado para este dia.
            </p>
          ) : (
            agendamentosDoDia.map((ag) => (
              <div key={ag.id} className="flex flex-col p-3 border rounded-lg bg-card hover:bg-muted/10 transition-colors gap-3">
                
                {/* Linha 1: Hora, Tipo e Status */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-amber-100 text-amber-800 p-1.5 rounded-md">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">
                        {new Date(ag.data_hora_inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <p className="text-xs font-medium text-amber-700">
                        {ag.tipos_atendimento?.nome}
                      </p>
                    </div>
                  </div>
                  <Badge 
                    variant={ag.status === 'confirmado' ? 'default' : 'secondary'}
                    className={
                      ag.status === 'confirmado' ? 'bg-green-600 hover:bg-green-700' : 
                      ag.status === 'pendente' ? 'bg-amber-500 hover:bg-amber-600' : 
                      'bg-red-500 hover:bg-red-600'
                    }
                  >
                    {ag.status}
                  </Badge>
                </div>

                {/* Linha 2: Nome do Consulente */}
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <User className="h-3 w-3" /> 
                  {ag.consulentes?.nome || "Disponível (vago)"}
                </div>

                {/* Linha 3: Botões de Ação (Só se tiver consulente) */}
                {ag.consulente_id && (
                  <div className="flex items-center justify-between pt-2 border-t mt-1">
                    <Button variant="outline" size="sm" onClick={() => enviarWhatsApp(ag.consulentes?.telefone, ag.consulentes?.nome, ag.tipos_atendimento?.nome, ag.data_hora_inicio)}>
                      <MessageCircle className="h-4 w-4 mr-1 text-green-600" /> WhatsApp
                    </Button>
                    
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-green-700 hover:bg-green-100" onClick={() => handleMudarStatus(ag.id, 'confirmado')} title="Confirmar">
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-700 hover:bg-amber-100" onClick={() => handleMudarStatus(ag.id, 'pendente')} title="Aguardando">
                        <Clock className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-700 hover:bg-red-100" onClick={() => handleMudarStatus(ag.id, 'cancelado')} title="Cancelar">
                        <X className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-700 hover:bg-red-100 ml-2 border-l pl-3 rounded-none" onClick={() => handleExcluir(ag.id)} title="Excluir Agendamento">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}