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
    // 👇 O grid com lg:grid-cols-2 garante que no celular fica 1 embaixo do outro
    <div className="grid lg:grid-cols-2 gap-4 md:gap-6 items-start">
      
      {/* COLUNA 1: CALENDÁRIO */}
      <Card>
        {/* 👇 Reduzi o padding e mudei o título */}
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-lg">Horários Disponíveis</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center px-2 py-2">
          <Calendar
            mode="single"
            selected={dataSelecionada}
            onSelect={setDataSelecionada}
            locale={ptBR}
            modifiers={{ comAgendamento: diasComAgendamento }}
            modifiersStyles={{
              comAgendamento: {
                fontWeight: "bold",
                color: "#ffffff",
                backgroundColor: "#d97706",
                borderRadius: "50%",
              },
            }}
            // 👇 Controla o tamanho do calendário no celular para não estourar a tela
            className="scale-90 sm:scale-100 origin-top"
          />
        </CardContent>
      </Card>

      {/* COLUNA 2: LISTA DO DIA */}
      <Card className="min-h-[400px] lg:min-h-[500px] flex flex-col">
        <CardHeader className="py-3 px-4 border-b">
          <CardTitle className="text-base sm:text-lg">
            {dataSelecionada 
              ? format(dataSelecionada, "EEEE, d 'de' MMMM", { locale: ptBR }) 
              : "Selecione uma data"}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {agendamentosDoDia.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">
              Nenhum atendimento marcado para este dia.
            </p>
          ) : (
            agendamentosDoDia.map((ag) => (
              <div key={ag.id} className="flex flex-col p-3 border rounded-lg bg-card hover:bg-muted/10 transition-colors gap-3">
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

                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <User className="h-3 w-3" /> 
                  {ag.consulentes?.nome || "Disponível (vago)"}
                </div>

                {ag.consulente_id && (
                  <div className="flex flex-wrap items-center justify-between pt-2 border-t mt-1 gap-2">
                    <Button variant="outline" size="sm" onClick={() => enviarWhatsApp(ag.consulentes?.telefone, ag.consulentes?.nome, ag.tipos_atendimento?.nome, ag.data_hora_inicio)} className="h-8">
                      <MessageCircle className="h-3 w-3 mr-1 text-green-600" /> WhatsApp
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
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-700 hover:bg-red-100 border-l pl-2 sm:pl-3 rounded-none" onClick={() => handleExcluir(ag.id)} title="Excluir Agendamento">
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