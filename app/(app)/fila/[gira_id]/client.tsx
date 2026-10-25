"use client"

import { useState, useEffect } from "react"
import { buscarFilaDaGira, chamarParaSaguao, encaminharParaMedium, pularChamada, type FilaCompleta, type ItemFila } from "@/lib/actions/fila"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Loader2, Play, CheckCircle2, Star, ArrowLeft, User, X, UserPlus } from "lucide-react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const TAGS_SUGERIDAS = ["saúde", "trabalho", "amor", "família", "financeiro", "espiritual", "proteção", "limpeza"]

export function FilaAdminClient({ giraId, filaInicial }: { giraId: string; filaInicial: FilaCompleta }) {
  const [fila, setFila] = useState(filaInicial)
  const [carregando, setCarregando] = useState(false)
  const [mediuns, setMediuns] = useState<{ id: string; nomeExibicao: string; }[]>([])
  
  // Estado do modal de encaminhar
  const [modalEncaminharAberto, setModalEncaminharAberto] = useState(false)
  const [reservaParaEncaminhar, setReservaParaEncaminhar] = useState<string | null>(null)
  const [membroSelecionado, setMembroSelecionado] = useState("")

  // Cambone (Registro)
  const [meuMembroId, setMeuMembroId] = useState<string | null>(null)
  const [texto, setTexto] = useState("")
  const [orientacoes, setOrientacoes] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [salvandoAtendimento, setSalvandoAtendimento] = useState(false)

  // Polling
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await buscarFilaDaGira(giraId)
      if (res.ok && res.dados) setFila(res.dados)
    }, 5000)
    return () => clearInterval(interval)
  }, [giraId])

  // Carrega médiuns
  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: user } = await supabase.auth.getUser()
      if (!user.user) return
      
      const { data: meuMembro } = await supabase.from("membros").select("id, terreiro_id").eq("user_id", user.user.id).single()
      if (!meuMembro) return
      setMeuMembroId(meuMembro.id)

      const { data: membrosData } = await supabase.from("membros").select("id, nome").eq("terreiro_id", meuMembro.terreiro_id).eq("pode_incorporar", true).eq("ativo", true).order("nome")
      const { data: vinculosData } = await supabase.from("membro_entidades").select("membro_id, entidade_id, entidades ( nome )")

      const listaFormatada = (membrosData || []).map(m => {
        const vinculo = vinculosData?.find(v => v.membro_id === m.id)
        const entNome = vinculo?.entidades ? (Array.isArray(vinculo.entidades) ? vinculo.entidades[0]?.nome : (vinculo.entidades as any)?.nome) : null
        return { id: m.id, nomeExibicao: entNome ? `${m.nome} (${entNome})` : m.nome }
      })
      setMediuns(listaFormatada)
    }
    load()
  }, [])

  async function handleChamarSaguao(qtd: number) {
    setCarregando(true)
    const res = await chamarParaSaguao(giraId, qtd)
    if (res.ok) {
      const nova = await buscarFilaDaGira(giraId)
      if (nova.ok && nova.dados) setFila(nova.dados)
      toast.success(`${qtd} chamados para a porta!`)
    } else { toast.error(res.erro) }
    setCarregando(false)
  }

  async function confirmarEncaminhamento() {
    if (!reservaParaEncaminhar || !membroSelecionado) return
    setCarregando(true)
    setModalEncaminharAberto(false)
    
    const res = await encaminharParaMedium(reservaParaEncaminhar, giraId, membroSelecionado)
    if (res.ok) {
      const nova = await buscarFilaDaGira(giraId)
      if (nova.ok && nova.dados) setFila(nova.dados)
      toast.success("Encaminhado para o médium!")
      setReservaParaEncaminhar(null)
      setMembroSelecionado("")
    } else { toast.error(res.erro) }
    setCarregando(false)
  }

  async function handleSalvarAtendimento() {
    if (!fila.chamandoAgora) return
    if (!texto.trim()) { toast.error("Escreva o que a entidade falou"); return }
    setSalvandoAtendimento(true)

    const supabase = createClient()
    const agora = new Date().toISOString()
    const entidadeId = fila.chamandoAgora.entidade_vinculada_id
    const mediumId = fila.chamandoAgora.membro_atendente_id
    const consulenteId = fila.chamandoAgora.consulente_id

    if (!entidadeId || !mediumId || !consulenteId) {
      toast.error("Erro: Faltam dados do médium ou consulente."); setSalvandoAtendimento(false); return
    }

    const { data: membroData } = await supabase.from("membros").select("terreiro_id").eq("id", meuMembroId).single()

    const { error: erroAtendimento } = await supabase.from("atendimentos").insert({
      terreiro_id: membroData?.terreiro_id,
      consulente_id: consulenteId,
      medium_id: mediumId,
      entidade_id: entidadeId,
      cambone_id: meuMembroId,
      gira_id: giraId,
      texto_atual: texto,
      orientacoes_atual: orientacoes || null,
      tags: tags.length > 0 ? tags : null,
      concluido: true,
      concluido_em: agora,
    })

    if (erroAtendimento) { toast.error("Erro no prontuário: " + erroAtendimento.message); setSalvandoAtendimento(false); return }

    const { error: erroReserva } = await supabase.from("reservas").update({ status: "atendeu", atendido_em: agora, observacoes_fila: texto }).eq("id", fila.chamandoAgora.id)

    if (erroReserva) { toast.error("Atendimento salvo, mas erro na reserva: " + erroReserva.message); setSalvandoAtendimento(false); return }

    toast.success("Atendimento registrado! Congá liberado.")
    setTexto(""); setOrientacoes(""); setTags([]); setTagInput("")
    setSalvandoAtendimento(false)
    
    const nova = await buscarFilaDaGira(giraId)
    if (nova.ok && nova.dados) setFila(nova.dados)
  }

  const { chamandoAgora, saguao = [], proximos, gira } = fila

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Play className="h-6 w-6 text-amber-600" /> Gestão da Fila</h1>
          <p className="text-sm text-muted-foreground">{gira.titulo}</p>
        </div>
        <Button variant="outline" asChild><Link href={`/giras/${giraId}`}><ArrowLeft className="mr-2 h-4 w-4" /> Voltar</Link></Button>
      </div>

      {/* MODAL PARA ESCOLHER O MÉDIUM (Encaminhar) */}
      <Dialog open={modalEncaminharAberto} onOpenChange={setModalEncaminharAberto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Encaminhar para qual médium?</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-4">
            <Select value={membroSelecionado} onValueChange={setMembroSelecionado}>
              <SelectTrigger className="h-14 text-lg"><SelectValue placeholder="Selecione o médium" /></SelectTrigger>
              <SelectContent>{mediuns.map(m => <SelectItem key={m.id} value={m.id} className="text-lg py-3">{m.nomeExibicao}</SelectItem>)}</SelectContent>
            </Select>
            <Button onClick={confirmarEncaminhamento} disabled={!membroSelecionado || carregando} className="w-full h-12 bg-amber-600 hover:bg-amber-700 text-lg">Encaminhar</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="porta" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-14">
          <TabsTrigger value="porta" className="text-base font-bold">📍 Porta / Saguão</TabsTrigger>
          <TabsTrigger value="salão" className="text-base font-bold">🏠 Salão (Cambone)</TabsTrigger>
        </TabsList>
        
        {/* ABA PORTEIRO */}
        <TabsContent value="porta" className="space-y-6 mt-6">
          
          {saguao.length > 0 && (
            <Card className="border-2 border-amber-400 bg-amber-50/30">
              <CardHeader className="pb-3"><CardTitle className="text-amber-800 text-sm uppercase tracking-wide">Aguardando na Porta ({saguao.length})</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {saguao.map((p: ItemFila) => (
                  <div key={p.id} className="flex items-center justify-between bg-white p-3 rounded-lg border shadow-sm">
                    <div>
                      <p className="font-bold text-lg"><span className="text-amber-600 font-mono mr-2">{String(p.numero).padStart(3, "0")}</span> {p.consulente_nome}</p>
                    </div>
                    <Button size="sm" onClick={() => { setReservaParaEncaminhar(p.id); setModalEncaminharAberto(true) }} className="bg-amber-600 hover:bg-amber-700">
                      <UserPlus className="h-4 w-4 mr-1" /> Chamar
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center justify-between">
                Próximos na Fila <span className="bg-muted px-2 py-0.5 rounded-full text-sm">{proximos.length}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3 mb-4">
                <Button onClick={() => handleChamarSaguao(1)} disabled={carregando || proximos.length === 0} className="bg-amber-600 hover:bg-amber-700">Chamar 1</Button>
                <Button onClick={() => handleChamarSaguao(3)} disabled={carregando || proximos.length === 0} className="bg-amber-600 hover:bg-amber-700">Chamar 3</Button>
                <Button onClick={() => handleChamarSaguao(5)} disabled={carregando || proximos.length === 0} className="bg-amber-600 hover:bg-amber-700">Chamar 5</Button>
              </div>
              
              <div className="max-h-[300px] overflow-y-auto divide-y border rounded-lg">
                {proximos.length === 0 ? <p className="p-4 text-center text-muted-foreground">Fila vazia.</p> : proximos.map((p: ItemFila) => (
                  <div key={p.id} className="flex items-center gap-3 p-3">
                    <span className="font-mono text-lg font-bold text-muted-foreground w-12">{String(p.numero).padStart(3, "0")}</span>
                    <p className="font-medium flex-1 flex items-center gap-2">{p.consulente_nome} {p.prioridade && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA CAMBONE */}
        <TabsContent value="salão" className="space-y-6 mt-6">
          {!chamandoAgora ? (
            <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground">Ninguém no congá. Encaminhe alguém do saguão.</CardContent></Card>
          ) : (
            <Card className="border-2 border-green-500 shadow-lg">
              <CardHeader className="bg-green-50 border-b pb-4">
                <CardTitle className="text-green-800 flex items-center justify-between">
                  <span>Registrando Atendimento</span>
                  <span className="bg-green-600 text-white px-3 py-1 rounded-full text-base">{String(chamandoAgora.numero).padStart(3, "0")}</span>
                </CardTitle>
                
                <div className="mt-4 space-y-2">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold">Consulente</p>
                    <p className="text-2xl font-bold text-green-900">{chamandoAgora.consulente_nome}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold">Médium no Congá</p>
                    <p className="text-2xl font-bold text-green-700 flex items-center gap-2"><User className="h-5 w-5" /> {chamandoAgora.membro_nome}</p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-5 pt-6">
                <div>
                  <Label className="text-base font-medium">O que a entidade falou <span className="text-red-500">*</span></Label>
                  <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} placeholder="Digite ou use o microfone 🎤..." className="text-base resize-none mt-1.5" />
                </div>

                <div>
                  <Label className="text-base font-medium">Recomendações</Label>
                  <Textarea value={orientacoes} onChange={(e) => setOrientacoes(e.target.value)} rows={3} placeholder="Ex: comprar vela branca..." className="text-base resize-none mt-1.5" />
                </div>

                <div>
                  <Label className="text-base font-medium">Tags</Label>
                  <div className="flex gap-2 mt-1.5">
                    <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="Digite e aperte Enter" className="h-11 text-base" onKeyDown={(e) => {
                      if (e.key === "Enter") { e.preventDefault(); const t = tagInput.trim().toLowerCase(); if (t && !tags.includes(t)) setTags([...tags, t]); setTagInput("") }
                    }} />
                    <Button type="button" variant="outline" onClick={() => { const t = tagInput.trim().toLowerCase(); if (t && !tags.includes(t)) setTags([...tags, t]); setTagInput("") }} disabled={!tagInput.trim()} className="h-11">Adicionar</Button>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {tags.map((t) => (
                        <Badge key={t} variant="secondary" className="gap-1 py-1 px-2">{t}<button type="button" onClick={() => setTags(tags.filter(tag => tag !== t))} className="hover:bg-black/10 rounded-full p-0.5"><X className="h-3 w-3" /></button></Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t">
                  <Button onClick={handleSalvarAtendimento} disabled={salvandoAtendimento || !texto.trim()} className="w-full bg-green-600 hover:bg-green-700 h-16 text-xl font-bold shadow-md">
                    {salvandoAtendimento ? <Loader2 className="animate-spin mr-2 h-6 w-6" /> : <CheckCircle2 className="mr-2 h-6 w-6" />} Salvar e Liberar Congá
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}