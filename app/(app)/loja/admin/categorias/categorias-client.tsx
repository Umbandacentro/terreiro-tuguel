'use client'

import { useState, useTransition } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  criarCategoria, atualizarCategoria, toggleCategoria, excluirCategoria,
  type CategoriaComContagem,
} from '@/lib/actions/loja/categorias'
import { gerarSlug } from '@/lib/utils/slug'

type FormState = { id?: string; nome: string; slug: string; ordem: number; ativo: boolean }

const FORM_VAZIO: FormState = { nome: '', slug: '', ordem: 0, ativo: true }

export function CategoriasClient({ categorias }: { categorias: CategoriaComContagem[] }) {
  const [openForm, setOpenForm] = useState(false)
  const [form, setForm] = useState<FormState>(FORM_VAZIO)
  const [slugManual, setSlugManual] = useState(false)
  const [excluirId, setExcluirId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const editando = Boolean(form.id)
  const categoriaAExcluir = categorias.find((c) => c.id === excluirId)

  function abrirCriar() {
    setForm(FORM_VAZIO)
    setSlugManual(false)
    setOpenForm(true)
  }

  function abrirEditar(c: CategoriaComContagem) {
    setForm({ id: c.id, nome: c.nome, slug: c.slug, ordem: c.ordem, ativo: c.ativo })
    setSlugManual(true)
    setOpenForm(true)
  }

  function handleNomeChange(nome: string) {
    setForm((f) => ({ ...f, nome, slug: slugManual ? f.slug : gerarSlug(nome) }))
  }

  function handleSalvar() {
    if (!form.nome.trim() || !form.slug.trim()) {
      toast.error('Preencha nome e slug.')
      return
    }
    startTransition(async () => {
      const payload = { nome: form.nome, slug: form.slug, ordem: form.ordem, ativo: form.ativo }
      const res = editando && form.id
        ? await atualizarCategoria(form.id, payload)
        : await criarCategoria(payload)

      if (!res.ok) { toast.error(res.error); return }
      toast.success(editando ? 'Categoria atualizada.' : 'Categoria criada.')
      setOpenForm(false)
    })
  }

  function handleToggle(id: string, ativo: boolean) {
    startTransition(async () => {
      const res = await toggleCategoria(id, ativo)
      if (!res.ok) { toast.error(res.error); return }
      toast.success(ativo ? 'Categoria ativada.' : 'Categoria desativada.')
    })
  }

  function handleExcluir() {
    if (!excluirId) return
    startTransition(async () => {
      const res = await excluirCategoria(excluirId)
      if (!res.ok) { toast.error(res.error); return }
      toast.success('Categoria excluída.')
      setExcluirId(null)
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={abrirCriar} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Nova categoria
        </Button>
      </div>

      {/* ==============================================
          MOBILE: LISTA DE CARDS (visível apenas < md)
          ============================================== */}
      <div className="md:hidden flex flex-col gap-3">
        {categorias.length === 0 && (
          <div className="rounded-lg border p-6 text-center text-muted-foreground">
            Nenhuma categoria cadastrada.
          </div>
        )}
        {categorias.map((c) => (
          <div key={c.id} className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium">{c.nome}</p>
                <p className="font-mono text-xs text-muted-foreground">{c.slug}</p>
              </div>
              <Switch
                checked={c.ativo}
                onCheckedChange={(v) => handleToggle(c.id, v)}
                disabled={pending}
              />
            </div>
            
            <div className="flex items-center justify-between mt-2 pt-2 border-t">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">Ordem: {c.ordem}</Badge>
                <Badge variant="secondary" className="text-xs">{c.total_produtos} produtos</Badge>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => abrirEditar(c)} disabled={pending}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setExcluirId(c.id)} disabled={pending}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ==============================================
          DESKTOP: TABELA (visível apenas >= md)
          ============================================== */}
      <div className="hidden md:block rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">Ordem</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead className="w-28 text-center">Produtos</TableHead>
              <TableHead className="w-24 text-center">Ativa</TableHead>
              <TableHead className="w-28 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categorias.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Nenhuma categoria cadastrada.
                </TableCell>
              </TableRow>
            )}
            {categorias.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="tabular-nums">{c.ordem}</TableCell>
                <TableCell className="font-medium">{c.nome}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{c.slug}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="secondary">{c.total_produtos}</Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Switch
                    checked={c.ativo}
                    onCheckedChange={(v) => handleToggle(c.id, v)}
                    disabled={pending}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => abrirEditar(c)} disabled={pending}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setExcluirId(c.id)} disabled={pending}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Modais (Formulário e Exclusão) permanecem os mesmos */}
      <Dialog open={openForm} onOpenChange={setOpenForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editando ? 'Editar categoria' : 'Nova categoria'}</DialogTitle>
            <DialogDescription>
              {editando ? 'Altere os dados da categoria.' : 'Adicione uma nova categoria global.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input
                value={form.nome}
                onChange={(e) => handleNomeChange(e.target.value)}
                placeholder="Ex: Velas"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug (URL)</Label>
              <Input
                value={form.slug}
                onChange={(e) => { setSlugManual(true); setForm((f) => ({ ...f, slug: gerarSlug(e.target.value) })) }}
                placeholder="velas"
                className="font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ordem</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.ordem}
                  onChange={(e) => setForm((f) => ({ ...f, ordem: Number(e.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Ativa</Label>
                <div className="flex h-10 items-center">
                  <Switch
                    checked={form.ativo}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, ativo: v }))}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenForm(false)} disabled={pending}>
              Cancelar
            </Button>
            <Button onClick={handleSalvar} disabled={pending}>
              {editando ? 'Salvar' : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(excluirId)} onOpenChange={(v) => !v && setExcluirId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir categoria?</DialogTitle>
            <DialogDescription>
              {categoriaAExcluir
                ? `Tem certeza que quer excluir "${categoriaAExcluir.nome}"? Essa ação não pode ser desfeita.`
                : 'Essa ação não pode ser desfeita.'}
              {' '}Categorias com produtos vinculados não podem ser excluídas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExcluirId(null)} disabled={pending}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleExcluir} disabled={pending}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}