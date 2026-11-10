"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { MessageCircle, Repeat, Check, X, HelpCircle, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"

export function AgendaAdmin({ terreiroId, terreiroNome, tiposIniciais, agendamentosIniciais, consulentesIniciais }: any) {
  const [tipos, setTipos] = useState(tiposIniciais)
  const [agendamentos, setAgendamentos] = useState(agendamentosIniciais)
  const [processando, setProcessando] = useState(false)

  // Estados para o modal de edição
  const [agendamentoEditando, setAgendamentoEditando] = useState<any>(null)

  function formatarData(dataIso: string) {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    }).format(new Date(dataIso)).replace(',', ' às')
  }

  // --- CRIA TIPO ---
  async function handleCriarTipo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setProcessando(true)
    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    const { error } = await supabase.from("tipos_atendimento").insert({
      terreiro_id: terreiroId,
      nome: formData.get("nome") as string,
      duracao_minutos: Number(formData.get("duracao")),
      modalidade: formData.get("modalidade") as string,
    })

    setProcessando(false)
    if (error) return toast.error("Erro ao criar tipo: " + error.message)
    toast.success("Tipo de atendimento criado!")
    window.location.reload()
  }

  // --- ABRIR AGENDA ---
  async function handleAbrirAgenda(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setProcessando(true)
    const formData = new FormData(e.currentTarget)
    const tipoId = formData.get("tipo_id") as string
    const data = formData.get("data") as string
    const horaInicio = formData.get("hora_inicio") as string
    const horaFim = formData.get("hora_fim") as string

    const tipoSelecionado = tipos.find((t: any) => t.id === tipoId)
    if (!tipoSelecionado) {
      setProcessando(false)
      return toast.error("Selecione um tipo de atendimento.")
    }

    const slots = []
    let atual = new Date(`${data}T${horaInicio}:00`)
    const fim = new Date(`${data}T${horaFim}:00`)
    const duracao = tipoSelecionado.duracao_minutos * 60000

    if (fim <= atual) {
      setProcessando(false)
      return toast.error("O horário final deve ser maior que o inicial.")
    }

    while (atual < fim) {
      slots.push({
        terreiro_id: terreiroId,
        tipo_atendimento_id: tipoId,
        data_hora_inicio: atual.toISOString(),
        data_hora_fim: new Date(atual.getTime() + duracao).toISOString(),
        status: "pendente",
      })
      atual = new Date(atual.getTime() + duracao)
    }

    const supabase = createClient()
    const { error } = await supabase.from("agendamentos").insert(slots)

    setProcessando(false)
    if (error) return toast.error("Erro ao abrir agenda: " + error.message)
    toast.success(`${slots.length} horários abertos com sucesso!`)
    window.location.reload()
  }

  // --- TRATAMENTO MANUAL ---
  async function handleTratamentoManual(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setProcessando(true)
    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    const consulenteId = formData.get("consulente_id") as string
    const tipoId = formData.get("tipo_id") as string
    const data = formData.get("data") as string
    const hora = formData.get("hora") as string
    const repeticoes = Number(formData.get("repeticoes")) || 1
    const intervaloDias = Number(formData.get("intervalo_dias")) || 7

    const tipo = tipos.find((t: any) => t.id === tipoId)
    if (!tipo) {
      setProcessando(false)
      return toast.error("Selecione o tipo de tratamento.")
    }

    const agendamentosParaCriar = []
    const dataBase = new Date(`${data}T${hora}:00`)

    for (let i = 0; i < repeticoes; i++) {
      const dataSessao = new Date(dataBase)
      dataSessao.setDate(dataSessao.getDate() + (i * intervaloDias)) 

      agendamentosParaCriar.push({
        terreiro_id: terreiroId,
        consulente_id: consulenteId,
        tipo_atendimento_id: tipoId,
        data_hora_inicio: dataSessao.toISOString(),
        data_hora_fim: new Date(dataSessao.getTime() + tipo.duracao_minutos * 60000).toISOString(),
        status: "pendente",
      })
    }

    const { error } = await supabase.from("agendamentos").insert(agendamentosParaCriar)

    setProcessando(false)
    if (error) return toast.error("Erro ao agendar: " + error.message)
    toast.success(`${agendamentosParaCriar.length} sessão(ões) agendada(s)!`)
    window.location.reload()
  }

  // --- MUDAR STATUS ---
  async function handleMudarStatus(id: string, novoStatus: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from("agendamentos")
      .update({ status: novoStatus })
      .eq("id", id)

    if (error) return toast.error("Erro: " + error.message)
    
    setAgendamentos((prev: any) => prev.map((a: any) => a.id === id ? { ...a, status: novoStatus } : a))
    toast.success(`Status alterado!`)
  }

  // --- EXCLUIR AGENDAMENTO ---
  async function handleExcluir(id: string) {
    if (!confirm("Tem certeza que deseja excluir este agendamento? Essa ação não pode ser desfeita.")) return
    
    const supabase = createClient()
    const { error } = await supabase.from("agendamentos").delete().eq("id", id)

    if (error) return toast.error("Erro ao excluir: " + error.message)
    
    setAgendamentos((prev: any) => prev.filter((a: any) => a.id !== id))
    toast.success("Agendamento excluído!")
  }

  // --- SALVAR EDIÇÃO ---
  async function handleSalvarEdicao(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!agendamentoEditando) return
    setProcessando(true)

    const formData = new FormData(e.currentTarget)
    const data = formData.get("data") as string
    const hora = formData.get("hora") as string
    const tipoId = formData.get("tipo_id") as string

    const tipo = tipos.find((t: any) => t.id === tipoId)
    if (!tipo) {
      setProcessando(false)
      return toast.error("Tipo inválido.")
    }

    const novaDataInicio = new Date(`${data}T${hora}:00`)
    const novaDataFim = new Date(novaDataInicio.getTime() + tipo.duracao_minutos * 60000)

    const supabase = createClient()
    const { error } = await supabase
      .from("agendamentos")
      .update({ 
        data_hora_inicio: novaDataInicio.toISOString(),
        data_hora_fim: novaDataFim.toISOString(),
        tipo_atendimento_id: tipoId
      })
      .eq("id", agendamentoEditando.id)

    setProcessando(false)
    if (error) return toast.error("Erro ao editar: " + error.message)

    toast.success("Agendamento atualizado!")
    setAgendamentoEditando(null)
    window.location.reload()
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
    <Tabs defaultValue="tipos" className="w-full">
      <TabsList className="grid w-full grid-cols-3 mb-6">
        <TabsTrigger value="tipos">1. Cadastrar Tipos</TabsTrigger>
        <TabsTrigger value="agenda">2. Abrir Agenda</TabsTrigger>
        <TabsTrigger value="tratamento">3. Tratamento de Cura</TabsTrigger>
      </TabsList>

      {/* ABA 1 */}
      <TabsContent value="tipos">
         <Card className="max-w-md mx-auto">
          <CardHeader><CardTitle>Novo Tipo de Atendimento</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCriarTipo} className="space-y-4">
              <div className="space-y-2">
                <Label>Nome do Atendimento</Label>
                <Input name="nome" placeholder="Ex: Passe de Cura" required />
              </div>
              <div className="space-y-2">
                <Label>Duração (minutos)</Label>
                <Input name="duracao" type="number" defaultValue={30} required />
              </div>
              <div className="space-y-2">
                <Label>Modalidade</Label>
                <Select name="modalidade" required>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="agenda_aberta">Agenda Aberta</SelectItem>
                    <SelectItem value="tratamento_fechado">Tratamento Fechado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={processando} className="w-full">Criar Tipo</Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ABA 2 */}
      <TabsContent value="agenda">
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 h-fit">
            <CardHeader><CardTitle>Abrir Novos Horários</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAbrirAgenda} className="space-y-4">
                <div className="space-y-2">
                  <Label>Tipo de Atendimento</Label>
                  <Select name="tipo_id" required>
                    <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                    <SelectContent>
                      {tipos.filter((t: any) => t.modalidade === 'agenda_aberta').map((t: any) => (
                        <SelectItem key={t.id} value={t.id}>{t.nome} ({t.duracao_minutos} min)</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Data</Label><Input type="date" name="data" required /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2"><Label>Início</Label><Input type="time" name="hora_inicio" required /></div>
                  <div className="space-y-2"><Label>Fim</Label><Input type="time" name="hora_fim" required /></div>
                </div>
                <Button type="submit" disabled={processando} className="w-full">Gerar Horários</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader><CardTitle>Agendamentos</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {agendamentos.map((ag: any) => (
                <div key={ag.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 border rounded-lg gap-3">
                  <div>
                    <p className="font-semibold">{formatarData(ag.data_hora_inicio)} - {ag.tipos_atendimento?.nome}</p>
                    <p className="text-sm text-muted-foreground">{ag.consulentes?.nome || "Disponível (vago)"}</p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {ag.consulente_id && (
                      <>
                        {/* BOTÃO WHATSAPP */}
                        <Button variant="outline" size="sm" onClick={() => enviarWhatsApp(ag.consulentes?.telefone, ag.consulentes?.nome, ag.tipos_atendimento?.nome, ag.data_hora_inicio)}>
                          <MessageCircle className="h-4 w-4 text-green-600" />
                        </Button>

                        {/* BOTÕES DE STATUS */}
                        <div className="flex bg-muted rounded-md p-1 gap-1">
                          <Button variant={ag.status === 'confirmado' ? 'default' : 'ghost'} size="sm" className={`h-7 px-2 ${ag.status === 'confirmado' ? 'bg-green-600' : 'text-green-700 hover:bg-green-100'}`} onClick={() => handleMudarStatus(ag.id, 'confirmado')} title="Confirmado"><Check className="h-4 w-4" /></Button>
                          <Button variant={ag.status === 'cancelado' ? 'default' : 'ghost'} size="sm" className={`h-7 px-2 ${ag.status === 'cancelado' ? 'bg-red-600' : 'text-red-700 hover:bg-red-100'}`} onClick={() => handleMudarStatus(ag.id, 'cancelado')} title="Cancelado"><X className="h-4 w-4" /></Button>
                          <Button variant={ag.status === 'pendente' ? 'default' : 'ghost'} size="sm" className={`h-7 px-2 ${ag.status === 'pendente' ? 'bg-amber-500' : 'text-amber-700 hover:bg-amber-100'}`} onClick={() => handleMudarStatus(ag.id, 'pendente')} title="Aguardando Resposta"><HelpCircle className="h-4 w-4" /></Button>
                        </div>
                      </>
                    )}

                    {/* 👇 BOTÕES DE EDITAR E EXCLUIR */}
                    <div className="flex gap-1 ml-2 pl-2 border-l">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-blue-600 hover:bg-blue-100" onClick={() => setAgendamentoEditando(ag)} title="Editar"><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-red-600 hover:bg-red-100" onClick={() => handleExcluir(ag.id)} title="Excluir"><Trash2 className="h-4 w-4" /></Button>
                    </div>

                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ABA 3 */}
      <TabsContent value="tratamento">
        <Card className="max-w-md mx-auto">
          <CardHeader><CardTitle>Agendar Tratamento de Cura</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleTratamentoManual} className="space-y-4">
              <div className="space-y-2">
                <Label>Consulente</Label>
                <Select name="consulente_id" required>
                  <SelectTrigger><SelectValue placeholder="Buscar..." /></SelectTrigger>
                  <SelectContent>
                    {consulentesIniciais.map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tipo de Tratamento</Label>
                <Select name="tipo_id" required>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {tipos.filter((t: any) => t.modalidade === 'tratamento_fechado').map((t: any) => (
                      <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2"><Label>Data da 1ª</Label><Input type="date" name="data" required /></div>
                <div className="space-y-2"><Label>Hora</Label><Input type="time" name="hora" required /></div>
              </div>
              <div className="space-y-2 p-3 bg-amber-50 border border-amber-200 rounded-md">
                <Label className="flex items-center gap-2 text-amber-800"><Repeat className="h-4 w-4" /> Repetição</Label>
                <div className="flex flex-wrap items-center gap-2 text-sm text-amber-900">
                  <span>Repetir</span>
                  <Input type="number" name="repeticoes" min={1} max={52} defaultValue={1} className="w-16 h-8 bg-white text-center" />
                  <span>vez(es) a cada</span>
                  <Input type="number" name="intervalo_dias" min={1} max={90} defaultValue={7} className="w-16 h-8 bg-white text-center" />
                  <span>dias</span>
                </div>
              </div>
              <Button type="submit" disabled={processando} className="w-full">Agendar</Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      {/* 👇 MODAL DE EDIÇÃO */}
      <Dialog open={!!agendamentoEditando} onOpenChange={() => setAgendamentoEditando(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Agendamento</DialogTitle>
          </DialogHeader>
          {agendamentoEditando && (
            <form onSubmit={handleSalvarEdicao} className="space-y-4">
              <div className="space-y-2">
                <Label>Tipo de Atendimento</Label>
                <Select name="tipo_id" defaultValue={agendamentoEditando.tipo_atendimento_id}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {tipos.map((t: any) => (
                      <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Input 
                    type="date" 
                    name="data" 
                    defaultValue={new Date(agendamentoEditando.data_hora_inicio).toISOString().split('T')[0]} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Hora</Label>
                  <Input 
                    type="time" 
                    name="hora" 
                    defaultValue={new Date(agendamentoEditando.data_hora_inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} 
                    required 
                  />
                </div>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setAgendamentoEditando(null)}>Cancelar</Button>
                <Button type="submit" disabled={processando}>Salvar Alterações</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

    </Tabs>
  )
}