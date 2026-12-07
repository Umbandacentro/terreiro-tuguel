"use client"

import { useState, useEffect } from "react"
import { buscarFilaDaGira, chamarParaSaguao, encaminharParaMedium, pularChamada, type FilaCompleta } from "@/lib/actions/fila"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Play, Star, ArrowLeft, X, UserPlus } from "lucide-react"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export function FilaAdminClient({ giraId, filaInicial }: { giraId: string; filaInicial: FilaCompleta }) {
  const [fila, setFila] = useState(filaInicial)
  const [carregando, setCarregando] = useState(false)
  
  // Modal de encaminhar
  const [modalEncaminharAberto, setModalEncaminharAberto] = useState(false)
  const [reservaParaEncaminhar, setReservaParaEncaminhar] = useState<string | null>(null)
  const [membroSelecionado, setMembroSelecionado] = useState("")

  // Polling
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await buscarFilaDaGira(giraId)
      if (res.ok && res.dados) setFila(res.dados)
    }, 5000)
    return () => clearInterval(interval)
  }, [giraId])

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

  async function handlePular(id: string) {
    if (!confirm("Pular chamada?")) return
    setCarregando(true)
    const res = await pularChamada(id, giraId)
    if (res.ok) {
      const nova = await buscarFilaDaGira(giraId)
      if (nova.ok && nova.dados) setFila(nova.dados)
    } else { toast.error(res.erro) }
    setCarregando(false)
  }

  const { saguao, proximos, mediuns, gira } = fila

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Play className="h-6 w-6 text-amber-600" /> Gestão da Fila</h1>
          <p className="text-sm text-muted-foreground">{gira.titulo}</p>
        </div>
        <Button variant="outline" asChild><Link href={`/giras/${giraId}`}><ArrowLeft className="mr-2 h-4 w-4" /> Voltar</Link></Button>
      </div>

      {/* MODAL PARA ESCOLHER O MÉDIUM */}
      <Dialog open={modalEncaminharAberto} onOpenChange={setModalEncaminharAberto}>
        <DialogContent>
          <DialogHeader><DialogTitle>Encaminhar para qual médium?</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-4">
            <Select value={membroSelecionado} onValueChange={setMembroSelecionado}>
              <SelectTrigger className="h-14 text-lg"><SelectValue placeholder="Selecione o médium" /></SelectTrigger>
              <SelectContent>
                {mediuns.map(m => (
                  <SelectItem key={m.id} value={m.id} className="text-lg py-3">
                    {m.nome} {m.entidade_nome ? `(${m.entidade_nome})` : ""} {m.atendimento_atual ? "⚠️ Ocupado" : "✅ Livre"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={confirmarEncaminhamento} disabled={!membroSelecionado || carregando} className="w-full h-12 bg-amber-600 hover:bg-amber-700 text-lg">
              Confirmar Encaminhamento
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="porta" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-14">
          <TabsTrigger value="porta" className="text-base font-bold">📍 Porta / Saguão</TabsTrigger>
          <TabsTrigger value="salão" className="text-base font-bold">🏠 Salão (Médiuns)</TabsTrigger>
        </TabsList>
        
        {/* ABA PORTEIRO */}
        <TabsContent value="porta" className="space-y-6 mt-6">
          {saguao.length > 0 && (
            <Card className="border-2 border-amber-400 bg-amber-50/30">
              <CardHeader className="pb-3"><CardTitle className="text-amber-800 text-sm uppercase tracking-wide">Aguardando na Porta ({saguao.length})</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {saguao.map((p) => (
                  <div key={p.id} className="flex items-center justify-between bg-white p-3 rounded-lg border shadow-sm">
                    <div>
                      <p className="font-bold text-lg"><span className="text-amber-600 font-mono mr-2">{String(p.numero).padStart(3, "0")}</span> {p.consulente_nome}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handlePular(p.id)} className="text-red-500 hover:text-red-700 h-8 w-8 p-0">
                        <X className="h-4 w-4" />
                      </Button>
                      <Button size="sm" onClick={() => { setReservaParaEncaminhar(p.id); setModalEncaminharAberto(true) }} className="bg-amber-600 hover:bg-amber-700 h-8">
                        <UserPlus className="h-4 w-4 mr-1" /> Chamar
                      </Button>
                    </div>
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
                {proximos.length === 0 ? <p className="p-4 text-center text-muted-foreground">Fila vazia.</p> : proximos.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 p-3">
                    <span className="font-mono text-lg font-bold text-muted-foreground w-12">{String(p.numero).padStart(3, "0")}</span>
                    <p className="font-medium flex-1 flex items-center gap-2">{p.consulente_nome} {p.prioridade && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA SALÃO (MÉDIUNS) */}
        <TabsContent value="salão" className="space-y-4 mt-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {mediuns.map((med) => {
              const atendendo = med.atendimento_atual
              return (
                <Card 
                  key={med.id} 
                  className={`border-2 shadow-sm overflow-hidden flex flex-col ${
                    atendendo ? 'border-green-500' : 'border-zinc-300'
                  }`}
                >
                  {/* Faixa de Status no Topo */}
                  <div className={`w-full text-center py-1 text-[10px] font-bold tracking-wider ${
                    atendendo ? 'bg-green-500 text-white' : 'bg-zinc-200 text-zinc-600'
                  }`}>
                    {atendendo ? "ATENDENDO" : "LIVRE"}
                  </div>

                  <CardContent className="p-3 flex flex-col flex-1 h-full">
                    <div>
                      <span className="font-bold text-sm leading-tight truncate block mb-0.5">{med.nome}</span>
                      {med.entidade_nome && (
                        <span className="text-[10px] text-amber-700 truncate block leading-tight">
                          {med.entidade_nome}
                        </span>
                      )}
                    </div>

                    {atendendo ? (
                      <div className="mt-3 pt-2 border-t border-green-200">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-black text-green-700 font-mono leading-none">{String(atendendo.numero).padStart(3, "0")}</span>
                          <span className="text-xs font-semibold leading-tight truncate">{atendendo.consulente_nome.split(' ')[0]}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 flex-1 flex items-center justify-center">
                        <span className="text-2xl font-black text-zinc-200 uppercase tracking-widest rotate-[-10deg]">
                          Livre
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
            {mediuns.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground py-10">Nenhum médium cadastrado para incorporar neste terreiro.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}