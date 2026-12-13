"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Droplets, Pencil, Trash2, Power, Beaker, ShieldAlert } from "lucide-react"
import { FormBanho } from "./form-banho"
import { toggleAtivoBanho, deletarBanho } from "@/lib/actions/banhos"

export function ListaBanhos({ banhosIniciais, tipos, elementos, isAdmin }: { banhosIniciais: any[], tipos: any[], elementos: any[], isAdmin: boolean }) {
  const [banhos, setBanhos] = useState(banhosIniciais)
  const [busca, setBusca] = useState("")
  const [filtro, setFiltro] = useState<"todos" | "ativos" | "inativos">("ativos")
  
  const [modalAberto, setModalAberto] = useState(false)
  const [banhoEditando, setBanhoEditando] = useState<any | null>(null)

  const filtrados = useMemo(() => {
    return banhos.filter((b) => {
      if (filtro === "ativos" && !b.ativo) return false
      if (filtro === "inativos" && b.ativo) return false
      if (busca) {
        const t = busca.toLowerCase()
        return b.nome.toLowerCase().includes(t) || (b.objetivos?.toLowerCase().includes(t) ?? false)
      }
      return true
    })
  }, [banhos, busca, filtro])

  async function handleToggle(b: any) {
    await toggleAtivoBanho(b.id, !b.ativo)
    setBanhos(prev => prev.map(x => x.id === b.id ? { ...x, ativo: !x.ativo } : x))
  }

  async function handleDelete(b: any) {
    if (!confirm(`Deletar o banho "${b.nome}"?`)) return
    const res = await deletarBanho(b.id)
    if (res.ok) setBanhos(prev => prev.filter(x => x.id !== b.id))
    else alert(res.erro)
  }

  function handleNovo() {
    setBanhoEditando(null)
    setModalAberto(true)
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col xl:flex-row gap-3 items-stretch xl:items-center bg-card p-2 rounded-lg border shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar por nome ou objetivo..." value={busca} onChange={(e) => setBusca(e.target.value)} className="pl-9 h-11 text-base border-none bg-transparent shadow-none focus-visible:ring-0" />
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value as any)} className="w-full sm:w-[120px] border rounded-md px-3 h-11 text-sm bg-background focus:ring-primary focus:border-primary outline-none">
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
            <option value="todos">Todos</option>
          </select>
          
          {/* 🆕 Botão Novo só aparece para Admin */}
          {isAdmin && (
            <Button onClick={handleNovo} className="h-11 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
              <Plus className="h-4 w-4 mr-2" /> Novo Banho
            </Button>
          )}
        </div>
      </div>

      <div className="text-sm text-muted-foreground pl-1">{filtrados.length} banho(s)</div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3 bg-primary/5 border-primary/20">
          <Droplets className="h-12 w-12 mx-auto text-primary/40" />
          <p className="text-muted-foreground">Nenhum banho cadastrado ainda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((b) => (
            <div key={b.id} className={`border rounded-lg bg-card p-5 space-y-4 shadow-sm hover:shadow-md transition-shadow relative flex flex-col ${!b.ativo ? 'opacity-60' : ''}`}>
              
              <div>
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-lg text-primary">{b.nome}</h3>
                  {!b.ativo && <Badge variant="outline" className="text-muted-foreground">Inativo</Badge>}
                </div>
                {b.tipos_banho && <Badge className="bg-primary/10 text-primary border-none mb-2">{b.tipos_banho.nome}</Badge>}
                <p className="text-sm font-medium text-muted-foreground">{b.objetivos}</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary/70 flex items-center gap-1"><Beaker className="h-3 w-3"/> Ingredientes</span>
                <ul className="text-sm space-y-1 mt-1">
                  {b.banho_elementos?.map((be: any) => (
                    <li key={be.elemento_id} className="flex justify-between border-b border-dashed pb-1">
                      <span>{be.elementos?.nome}</span>
                      <span className="text-muted-foreground text-xs">{be.quantidade}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary/70">Modo de Preparo</span>
                <p className="text-sm whitespace-pre-wrap line-clamp-3">{b.modo_preparo}</p>
              </div>

              {b.contraindicacoes && (
                <div className="space-y-1 bg-red-50 p-2 rounded-md border border-red-100">
                  <span className="text-xs font-semibold text-red-600 flex items-center gap-1"><ShieldAlert className="h-3 w-3"/> Cuidados</span>
                  <p className="text-xs text-red-700 line-clamp-2">{b.contraindicacoes}</p>
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t mt-auto">
                {isAdmin ? (
                  <>
                    <Button variant="outline" size="sm" onClick={() => { setBanhoEditando(b); setModalAberto(true) }} className="flex-1 border-primary/30 hover:bg-primary/10 hover:text-primary">
                      <Pencil className="h-4 w-4 mr-2" /> Editar
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleToggle(b)} className="border-primary/30 hover:bg-primary/10 hover:text-primary">
                      <Power className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(b)} className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <span className="text-xs text-muted-foreground text-center w-full py-2 bg-muted/30 rounded-md">
                    Visualização do Consulente
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isAdmin && (
        <FormBanho
          aberto={modalAberto}
          onFechar={() => setModalAberto(false)}
          onSalvo={() => { setModalAberto(false); window.location.reload() }}
          banhoParaEditar={banhoEditando}
          tipos={tipos}
          elementos={elementos}
        />
      )}
    </div>
  )
}