"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Plus, Trash2, Edit } from "lucide-react"
import { salvarTipoGira, deletarTipoGira } from "@/lib/actions/tipos-gira"
import { toast } from "sonner"

export function ListaTiposGira({ tiposIniciais }: { tiposIniciais: any[] }) {
  const [tipos, setTipos] = useState(tiposIniciais)
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState<any>(null)
  const [salvando, setSalvando] = useState(false)

  // Campos do form
  const [nome, setNome] = useState("")
  const [descricao, setDescricao] = useState("")
  const [destinatarios, setDestinatarios] = useState<string[]>(["consulentes"])

  function abrirNovo() {
    setEditando(null)
    setNome("")
    setDescricao("")
    setDestinatarios(["consulentes"])
    setModalAberto(true)
  }

  function abrirEditar(t: any) {
    setEditando(t)
    setNome(t.nome)
    setDescricao(t.descricao || "")
    setDestinatarios(t.destinatarios)
    setModalAberto(true)
  }

  async function handleSalvar() {
    if (!nome.trim()) { toast.error("O nome é obrigatório"); return }
    setSalvando(true)
    const res = await salvarTipoGira({ id: editando?.id, nome, descricao, destinatarios })
    setSalvando(false)
    if (res.ok) {
      toast.success(editando ? "Tipo atualizado!" : "Tipo criado!")
      setModalAberto(false)
      window.location.reload() // Recarrega para buscar do banco
    } else {
      toast.error(res.erro)
    }
  }

  async function handleDeletar(id: string) {
    if (!confirm("Tem certeza? Isso não apaga as giras existentes, mas elas perderão o tipo.")) return
    const res = await deletarTipoGira(id)
    if (res.ok) { toast.success("Tipo removido!"); window.location.reload() }
    else toast.error(res.erro)
  }

  function toggleDestinatario(valor: string) {
    setDestinatarios(prev => prev.includes(valor) ? prev.filter(v => v !== valor) : [...prev, valor])
  }

  return (
    <div className="space-y-4">
      <Button onClick={abrirNovo} className="bg-amber-600 hover:bg-amber-700">
        <Plus className="h-4 w-4 mr-2" /> Novo Tipo de Gira
      </Button>

      <div className="grid gap-3">
        {tipos.map(t => (
          <Card key={t.id}>
            <CardContent className="flex items-start justify-between p-4">
              <div>
                <p className="font-bold">{t.nome}</p>
                {t.descricao && <p className="text-sm text-muted-foreground">{t.descricao}</p>}
                <div className="flex gap-1 mt-2">
                  {t.destinatarios.map((d: string) => (
                    <span key={d} className="text-[10px] bg-zinc-100 px-2 py-0.5 rounded-full uppercase font-bold">{d}</span>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => abrirEditar(t)}><Edit className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => handleDeletar(t.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={modalAberto} onOpenChange={setModalAberto}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editando ? "Editar Tipo" : "Novo Tipo"}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label>Nome *</Label>
              <Input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: Gira de Cura" />
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Explique o que acontece nessa gira..." />
            </div>
            <div>
              <Label className="mb-2 block">Quem participa?</Label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox checked={destinatarios.includes("consulentes")} onCheckedChange={() => toggleDestinatario("consulentes")} />
                  Consulentes
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox checked={destinatarios.includes("membros")} onCheckedChange={() => toggleDestinatario("membros")} />
                  Membros da Corrente
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalAberto(false)}>Cancelar</Button>
            <Button onClick={handleSalvar} disabled={salvando} className="bg-amber-600 hover:bg-amber-700">{salvando ? "Salvando..." : "Salvar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}