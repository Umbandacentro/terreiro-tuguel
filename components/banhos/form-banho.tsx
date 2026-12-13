"use client"

import { useState, useEffect } from "react"
import { salvarBanho, criarTipoBanho, criarElemento } from "@/lib/actions/banhos"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, X } from "lucide-react"
import { toast } from "sonner"

export function FormBanho({ aberto, onFechar, onSalvo, banhoParaEditar, tipos, elementos }: {
  aberto: boolean
  onFechar: () => void
  onSalvo: () => void
  banhoParaEditar?: any | null
  tipos: any[]
  elementos: any[]
}) {
  const [salvando, setSalvando] = useState(false)
  const [formData, setFormData] = useState({
    nome: "", tipo_id: "", objetivos: "", tipo_preparo: "Infusão (Quente)",
    modo_preparo: "", antes_aplicar: "", como_aplicar: "", depois_banho: "",
    descarte_sobras: "", contraindicacoes: "", ativo: true,
  })
  
  const [listaTipos, setListaTipos] = useState(tipos)
  const [listaElementos, setListaElementos] = useState(elementos)
  
  const [elementosSelecionados, setElementosSelecionados] = useState<{id: string, quantidade: string}[]>([])

  // 🆕 Estados para controlar os modais customizados (em vez do window.prompt)
  const [modalTipoAberto, setModalTipoAberto] = useState(false)
  const [novoTipoNome, setNovoTipoNome] = useState("")
  const [salvandoTipo, setSalvandoTipo] = useState(false)

  const [modalElementoAberto, setModalElementoAberto] = useState(false)
  const [novoElementoNome, setNovoElementoNome] = useState("")
  const [salvandoElemento, setSalvandoElemento] = useState(false)

  useEffect(() => {
    setListaTipos(tipos)
    setListaElementos(elementos)
  }, [tipos, elementos])

  useEffect(() => {
    if (aberto && banhoParaEditar) {
      setFormData({
        nome: banhoParaEditar.nome, tipo_id: banhoParaEditar.tipo_id, objetivos: banhoParaEditar.objetivos,
        tipo_preparo: banhoParaEditar.tipo_preparo || "Infusão (Quente)", modo_preparo: banhoParaEditar.modo_preparo,
        antes_aplicar: banhoParaEditar.antes_aplicar || "", como_aplicar: banhoParaEditar.como_aplicar,
        depois_banho: banhoParaEditar.depois_banho || "", descarte_sobras: banhoParaEditar.descarte_sobras || "",
        contraindicacoes: banhoParaEditar.contraindicacoes || "", ativo: banhoParaEditar.ativo,
      })
      setElementosSelecionados(banhoParaEditar.banho_elementos?.map((be: any) => ({ id: be.elemento_id, quantidade: be.quantidade })) || [])
    } else {
      setFormData({
        nome: "", tipo_id: "", objetivos: "", tipo_preparo: "Infusão (Quente)",
        modo_preparo: "", antes_aplicar: "", como_aplicar: "", depois_banho: "",
        descarte_sobras: "", contraindicacoes: "", ativo: true,
      })
      setElementosSelecionados([])
    }
  }, [aberto, banhoParaEditar])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSalvando(true)
    const res = await salvarBanho({ id: banhoParaEditar?.id, ...formData, elementos: elementosSelecionados })
    setSalvando(false)
    if (res.ok) { toast.success("Banho salvo!"); onSalvo() } 
    else { toast.error(res.erro) }
  }

  // 🆕 Função para salvar o novo Tipo pelo Modal
  async function handleSalvarNovoTipo() {
    if (!novoTipoNome.trim()) return
    setSalvandoTipo(true)
    const res = await criarTipoBanho(novoTipoNome)
    setSalvandoTipo(false)
    
    if (res.ok && res.data) {
      setListaTipos([...listaTipos, res.data])
      setFormData({ ...formData, tipo_id: res.data.id })
      setModalTipoAberto(false)
      setNovoTipoNome("")
      toast.success("Tipo criado com sucesso!")
    } else {
      toast.error(res.erro)
    }
  }

  // 🆕 Função para salvar o novo Elemento pelo Modal
  async function handleSalvarNovoElemento() {
    if (!novoElementoNome.trim()) return
    setSalvandoElemento(true)
    const res = await criarElemento(novoElementoNome)
    setSalvandoElemento(false)
    
    if (res.ok && res.data) {
      setListaElementos([...listaElementos, res.data])
      adicionarElemento(res.data.id)
      setModalElementoAberto(false)
      setNovoElementoNome("")
      toast.success("Elemento criado com sucesso!")
    } else {
      toast.error(res.erro)
    }
  }

  function adicionarElemento(id: string) {
    if (elementosSelecionados.find(e => e.id === id)) return
    setElementosSelecionados([...elementosSelecionados, { id, quantidade: "" }])
  }

  function atualizarQuantidade(id: string, quantidade: string) {
    setElementosSelecionados(prev => prev.map(e => e.id === id ? { ...e, quantidade } : e))
  }

  function removerElemento(id: string) {
    setElementosSelecionados(prev => prev.filter(e => e.id !== id))
  }

  return (
    <>
      <Dialog open={aberto} onOpenChange={onFechar}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{banhoParaEditar ? "Editar Banho" : "Novo Banho"}</DialogTitle>
            <DialogDescription>Preencha os detalhes da receita.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 py-2">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b pb-4">
              <div className="space-y-2">
                <Label>Nome do Banho</Label>
                <Input required placeholder="Ex: Banho de Descarga Pesada" value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Tipo de Banho</Label>
                  <button type="button" onClick={() => setModalTipoAberto(true)} className="text-xs text-primary font-semibold hover:underline">
                    + Novo Tipo
                  </button>
                </div>
                <select required value={formData.tipo_id} onChange={(e) => setFormData({ ...formData, tipo_id: e.target.value })} className="w-full h-10 border rounded-md px-3 text-sm bg-background">
                  <option value="" disabled>Selecione o tipo...</option>
                  {listaTipos.map((t: any) => <option key={t.id} value={t.id}>{t.nome}</option>)}
                </select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Objetivo Principal</Label>
                <Input required placeholder="Ex: Limpeza espiritual, afastar olho gordo..." value={formData.objetivos} onChange={(e) => setFormData({ ...formData, objetivos: e.target.value })} />
              </div>
            </div>

            {/* INGREDIENTES (N:N) */}
            <div className="space-y-3 border-b pb-4">
              <div className="flex items-center justify-between">
                <Label className="text-primary font-semibold text-base">Ingredientes (Elementos)</Label>
                <button type="button" onClick={() => setModalElementoAberto(true)} className="text-xs text-primary font-semibold hover:underline">
                  + Novo Elemento
                </button>
              </div>
              <div className="flex gap-2">
                <select onChange={(e) => { adicionarElemento(e.target.value); e.target.value = ""; }} className="flex-1 h-10 border rounded-md px-3 text-sm bg-background">
                  <option value="">+ Adicionar ingrediente da lista...</option>
                  {listaElementos.map((el: any) => <option key={el.id} value={el.id}>{el.nome} ({el.categoria || 'Sem cat.'})</option>)}
                </select>
              </div>
              
              {elementosSelecionados.length > 0 && (
                <div className="space-y-2 mt-3">
                  {elementosSelecionados.map(elId => {
                    const elem = listaElementos.find((e: any) => e.id === elId.id)
                    return (
                      <div key={elId.id} className="flex items-center gap-2 bg-muted/50 p-2 rounded-md">
                        <span className="flex-1 text-sm font-medium">{elem?.nome}</span>
                        <Input placeholder="Qtd (ex: 3 folhas)" value={elId.quantidade} onChange={(e) => atualizarQuantidade(elId.id, e.target.value)} className="w-40 h-8 text-xs bg-white" />
                        <Button type="button" variant="ghost" size="icon" onClick={() => removerElemento(elId.id)} className="h-8 w-8 text-red-500 hover:bg-red-50"><X className="h-4 w-4" /></Button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* PREPARO */}
            <div className="space-y-3 border-b pb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tipo de Preparo</Label>
                  <select value={formData.tipo_preparo} onChange={(e) => setFormData({ ...formData, tipo_preparo: e.target.value })} className="w-full h-10 border rounded-md px-3 text-sm bg-background">
                    <option>Infusão (Quente)</option>
                    <option>Maceração (Frio)</option>
                    <option>Misto</option>
                    <option>Outro</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Modo de Preparo</Label>
                <textarea required className="w-full min-h-[80px] p-3 rounded-md border text-sm" placeholder="Ferva 1 litro de água..." value={formData.modo_preparo} onChange={(e) => setFormData({ ...formData, modo_preparo: e.target.value })} />
              </div>
            </div>

            {/* APLICAÇÃO */}
            <div className="space-y-3 border-b pb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Antes de Aplicar</Label><textarea className="w-full min-h-[60px] p-3 rounded-md border text-sm" value={formData.antes_aplicar} onChange={(e) => setFormData({ ...formData, antes_aplicar: e.target.value })} /></div>
                <div className="space-y-2"><Label>Como Aplicar</Label><textarea required className="w-full min-h-[60px] p-3 rounded-md border text-sm" value={formData.como_aplicar} onChange={(e) => setFormData({ ...formData, como_aplicar: e.target.value })} /></div>
                <div className="space-y-2"><Label>Depois do Banho</Label><textarea className="w-full min-h-[60px] p-3 rounded-md border text-sm" value={formData.depois_banho} onChange={(e) => setFormData({ ...formData, depois_banho: e.target.value })} /></div>
                <div className="space-y-2"><Label>Descarte das Sobras</Label><textarea className="w-full min-h-[60px] p-3 rounded-md border text-sm" value={formData.descarte_sobras} onChange={(e) => setFormData({ ...formData, descarte_sobras: e.target.value })} /></div>
              </div>
              <div className="space-y-2">
                <Label className="text-red-600">Contraindicações / Cuidados</Label>
                <textarea className="w-full min-h-[60px] p-3 rounded-md border text-sm border-red-200 bg-red-50/50" value={formData.contraindicacoes} onChange={(e) => setFormData({ ...formData, contraindicacoes: e.target.value })} />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3 border-primary/20 bg-primary/5">
              <Label>Banho Ativo (visível para todos)</Label>
              <Switch checked={formData.ativo} onCheckedChange={(v) => setFormData({ ...formData, ativo: v })} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onFechar}>Cancelar</Button>
              <Button type="submit" disabled={salvando} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Salvar Banho
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 🆕 MODAL CUSTOMIZADO PARA NOVO TIPO */}
      <Dialog open={modalTipoAberto} onOpenChange={setModalTipoAberto}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Tipo de Banho</DialogTitle>
            <DialogDescription>Digite o nome da nova categoria.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input 
              placeholder="Ex: Descarrego, Cura, Atração..." 
              value={novoTipoNome} 
              onChange={(e) => setNovoTipoNome(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSalvarNovoTipo(); } }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalTipoAberto(false)}>Cancelar</Button>
            <Button onClick={handleSalvarNovoTipo} disabled={salvandoTipo} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {salvandoTipo ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 🆕 MODAL CUSTOMIZADO PARA NOVO ELEMENTO */}
      <Dialog open={modalElementoAberto} onOpenChange={setModalElementoAberto}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Elemento / Ingrediente</DialogTitle>
            <DialogDescription>Digite o nome do novo elemento.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input 
              placeholder="Ex: Espada de São Jorge, Mel..." 
              value={novoElementoNome} 
              onChange={(e) => setNovoElementoNome(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSalvarNovoElemento(); } }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalElementoAberto(false)}>Cancelar</Button>
            <Button onClick={handleSalvarNovoElemento} disabled={salvandoElemento} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {salvandoElemento ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}