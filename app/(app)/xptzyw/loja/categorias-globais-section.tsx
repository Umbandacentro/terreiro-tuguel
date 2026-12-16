'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Plus, Pencil, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { salvarCategoriaGlobal } from '@/lib/actions/loja/global'

type Categoria = { id: string; nome: string; ativo: boolean }

export function CategoriasGlobaisSection({ categorias }: { categorias: Categoria[] }) {
  const [aberto, setAberto] = useState(false)
  const [editando, setEditando] = useState<Categoria | null>(null)
  const [nome, setNome] = useState('')
  const [ativo, setAtivo] = useState(true)
  const [salvando, setSalvando] = useState(false)

  function abrirNovo() {
    setEditando(null)
    setNome('')
    setAtivo(true)
    setAberto(true)
  }

  function abrirEditar(c: Categoria) {
    setEditando(c)
    setNome(c.nome)
    setAtivo(c.ativo)
    setAberto(true)
  }

  async function handleSalvar() {
    if (!nome.trim()) return
    setSalvando(true)
    const res = await salvarCategoriaGlobal({ id: editando?.id, nome, ativo })
    setSalvando(false)
    if (res.ok) {
      toast.success('Categoria salva.')
      setAberto(false)
      window.location.reload()
    } else {
      toast.error(res.error || 'Erro ao salvar')
    }
  }

  return (
    <div className="border rounded-lg p-4 bg-card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">
          Categorias Globais
        </h2>
        <Button size="sm" onClick={abrirNovo}>
          <Plus className="h-4 w-4 mr-1" /> Nova
        </Button>
      </div>

      {categorias.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhuma categoria global ainda. Crie a primeira para poder cadastrar produtos globais.
        </p>
      ) : (
        <ul className="space-y-1">
          {categorias.map(c => (
            <li key={c.id} className="flex items-center justify-between text-sm border-b last:border-0 py-1.5">
              <span>
                {c.nome}{' '}
                {!c.ativo && <span className="text-xs text-muted-foreground">(inativa)</span>}
              </span>
              <Button size="sm" variant="ghost" onClick={() => abrirEditar(c)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editando ? 'Editar categoria global' : 'Nova categoria global'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Nome</Label>
              <Input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Velas, Ervas, Guias..."
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={ativo} onCheckedChange={setAtivo} />
              <Label>Ativa</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
            <Button onClick={handleSalvar} disabled={salvando || !nome.trim()}>
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}