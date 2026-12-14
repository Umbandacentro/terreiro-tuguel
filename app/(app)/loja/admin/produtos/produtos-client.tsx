'use client'

import { useState, useTransition, useRef } from 'react'
import { Pencil, Plus, Trash2, Image as ImageIcon, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { salvarProduto, toggleProduto, excluirProduto } from '@/lib/actions/loja/produtos'
import { comprimirImagem } from '@/lib/compress-image'

type Produto = any
type Categoria = { id: string; nome: string }

type ImagemItem =
  | { type: 'existente'; url: string; preview: string }
  | { type: 'nova'; file: File; preview: string }

export function ProdutosClient({ produtos, categorias }: { produtos: Produto[], categorias: Categoria[] }) {
  const [openForm, setOpenForm] = useState(false)
  const [editando, setEditando] = useState<Produto | null>(null)
  const [excluirId, setExcluirId] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [salvando, setSalvando] = useState(false)

  const [ativo, setAtivo] = useState(true)
  const [destaque, setDestaque] = useState(false)

  // 🆕 Categoria controlada por state (garante que o valor vai no FormData)
  const [categoriaId, setCategoriaId] = useState<string>("")

  const [imagens, setImagens] = useState<ImagemItem[]>([])
  const [processandoImagens, setProcessandoImagens] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function abrirCriar() {
    setEditando(null)
    setAtivo(true)
    setDestaque(false)
    setCategoriaId("")
    setImagens([])
    setOpenForm(true)
  }

  function abrirEditar(p: Produto) {
    setEditando(p)
    setAtivo(p.ativo)
    setDestaque(p.destaque)
    setCategoriaId(p.categoria_id || "")
    const existentes: ImagemItem[] = (p.imagens_urls || []).map((url: string) => ({
      type: 'existente',
      url,
      preview: url,
    }))
    setImagens(existentes)
    setOpenForm(true)
  }

  async function handleImagensChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return
    const files = Array.from(e.target.files)
    e.target.value = ''

    if (imagens.length + files.length > 4) {
      toast.error('Máximo de 4 imagens por produto.')
      return
    }

    setProcessandoImagens(true)
    const novas: ImagemItem[] = []
    for (const file of files) {
      try {
        const comprimida = await comprimirImagem(file)
        console.log('📸 Compressão:', {
          original: file.size,
          comprimida: comprimida.size,
          type: comprimida.type,
        })
        if (comprimida.size === 0) {
          toast.error(`Falha ao processar ${file.name}`)
          continue
        }
        novas.push({
          type: 'nova',
          file: comprimida,
          preview: URL.createObjectURL(comprimida),
        })
      } catch (err) {
        console.error('❌ Erro ao comprimir:', err)
        toast.error(`Não foi possível processar ${file.name}`)
      }
    }
    setProcessandoImagens(false)
    setImagens(prev => [...prev, ...novas])
  }

  function removerImagem(index: number) {
    setImagens(prev => {
      const removida = prev[index]
      if (removida?.type === 'nova') URL.revokeObjectURL(removida.preview)
      return prev.filter((_, i) => i !== index)
    })
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (salvando) return

    const formEl = e.currentTarget
    const formData = new FormData(formEl)

    // 🆕 Garante que os campos controlados entram no FormData
    formData.set('categoria_id', categoriaId)
    formData.set('ativo', String(ativo))
    formData.set('destaque', String(destaque))

    if (editando) formData.set('id', editando.id)

    // Imagens existentes (URLs já no Supabase)
    const existentes = imagens
      .filter((i): i is { type: 'existente'; url: string; preview: string } => i.type === 'existente')
      .map(i => i.url)
    formData.set('imagens_existentes', JSON.stringify(existentes))

    // Sobrescreve o campo 'imagens' com os arquivos comprimidos
    formData.delete('imagens')
    imagens.forEach(i => {
      if (i.type === 'nova') formData.append('imagens', i.file)
    })

    // 🪵 Logs de diagnóstico
    console.log('📤 Enviando produto:', {
      nome: formData.get('nome'),
      categoria_id: formData.get('categoria_id'),
      preco: formData.get('preco'),
      estoque: formData.get('estoque'),
      imagens_novas: imagens.filter(i => i.type === 'nova').length,
      imagens_existentes: existentes.length,
      editando: Boolean(editando),
    })

    // Validação client-side antes de enviar
    if (!formData.get('nome') || !categoriaId || !formData.get('preco')) {
      alert('Preencha Nome, Categoria e Preço antes de salvar.')
      return
    }

    setSalvando(true)
    startTransition(async () => {
      try {
        const res = await salvarProduto(formData)
        console.log('📥 Resposta do servidor:', res)

        if (!res.ok) {
          // 🆕 alerta visível no celular além do toast
          alert(`Erro ao salvar: ${res.error}`)
          toast.error(res.error)
          return
        }
        toast.success(editando ? 'Produto atualizado.' : 'Produto criado.')
        setOpenForm(false)
      } catch (err: any) {
        console.error('❌ Exceção ao salvar:', err)
        alert(`Erro inesperado: ${err?.message || err}`)
        toast.error(err?.message || 'Erro inesperado')
      } finally {
        setSalvando(false)
      }
    })
  }

  function handleToggle(id: string, campo: 'ativo' | 'destaque', valor: boolean) {
    startTransition(async () => {
      const res = await toggleProduto(id, campo, valor)
      if (!res.ok) { toast.error(res.error); return }
      toast.success('Produto atualizado.')
    })
  }

  function handleExcluir() {
    if (!excluirId) return
    startTransition(async () => {
      const res = await excluirProduto(excluirId)
      if (!res.ok) { toast.error(res.error); return }
      toast.success('Produto excluído.')
      setExcluirId(null)
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={abrirCriar} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Novo Produto
        </Button>
      </div>

      {/* MOBILE: LISTA DE CARDS */}
      <div className="md:hidden flex flex-col gap-3">
        {produtos.map((p) => (
          <div key={p.id} className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
            <div className="flex gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted flex items-center justify-center border">
                {p.imagens_urls?.[0] ? (
                  <img src={p.imagens_urls[0]} alt={p.nome} className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-8 w-8 text-muted-foreground/50" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium line-clamp-2">{p.nome}</p>
                <p className="text-xs text-muted-foreground">{p.categorias_produto?.nome || 'Sem categoria'}</p>
                <p className="mt-1 font-semibold text-primary">
                  R$ {p.preco_promocional ? p.preco_promocional.toFixed(2) : p.preco.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">Estoque: {p.estoque}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-2 pt-2 border-t">
              <div className="flex gap-4">
                <div className="flex items-center gap-1">
                  <Switch checked={p.ativo} onCheckedChange={(v) => handleToggle(p.id, 'ativo', v)} />
                  <span className="text-xs">Ativo</span>
                </div>
                <div className="flex items-center gap-1">
                  <Switch checked={p.destaque} onCheckedChange={(v) => handleToggle(p.id, 'destaque', v)} />
                  <span className="text-xs">Destaque</span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => abrirEditar(p)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setExcluirId(p.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP: TABELA */}
      <div className="hidden md:block rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Imagem</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead className="text-center">Estoque</TableHead>
              <TableHead className="text-center">Ativo</TableHead>
              <TableHead className="text-center">Destaque</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {produtos.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                  Nenhum produto cadastrado.
                </TableCell>
              </TableRow>
            )}
            {produtos.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="h-10 w-10 overflow-hidden rounded bg-muted border flex items-center justify-center">
                    {p.imagens_urls?.[0] ? (
                      <img src={p.imagens_urls[0]} alt={p.nome} className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-muted-foreground/50" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium">{p.nome}</TableCell>
                <TableCell className="text-muted-foreground">{p.categorias_produto?.nome || '-'}</TableCell>
                <TableCell>
                  {p.preco_promocional ? (
                    <div className="flex flex-col">
                      <span className="text-xs text-green-600 font-semibold">R$ {p.preco_promocional.toFixed(2)}</span>
                      <span className="text-xs text-muted-foreground line-through">R$ {p.preco.toFixed(2)}</span>
                    </div>
                  ) : (
                    <span className="font-semibold">R$ {p.preco.toFixed(2)}</span>
                  )}
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={p.estoque > 0 ? "secondary" : "destructive"}>{p.estoque}</Badge>
                </TableCell>
                <TableCell className="text-center">
                  <Switch checked={p.ativo} onCheckedChange={(v) => handleToggle(p.id, 'ativo', v)} />
                </TableCell>
                <TableCell className="text-center">
                  <Switch checked={p.destaque} onCheckedChange={(v) => handleToggle(p.id, 'destaque', v)} />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => abrirEditar(p)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setExcluirId(p.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* MODAL: FORMULÁRIO */}
      <Dialog open={openForm} onOpenChange={setOpenForm}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editando ? 'Editar Produto' : 'Novo Produto'}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome do Produto *</Label>
              <Input name="nome" defaultValue={editando?.nome} required />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Categoria *</Label>
                {/* 🆕 Select controlado + hidden input para garantir no FormData */}
                <Select value={categoriaId} onValueChange={setCategoriaId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categorias.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" name="categoria_id" value={categoriaId} />
              </div>
              <div className="space-y-2">
                <Label>Estoque *</Label>
                <Input name="estoque" type="number" min="0" defaultValue={editando?.estoque ?? 0} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Preço Original (R$) *</Label>
                <Input name="preco" type="number" step="0.01" min="0" defaultValue={editando?.preco} required />
              </div>
              <div className="space-y-2">
                <Label>Preço Promocional (R$)</Label>
                <Input name="preco_promocional" type="number" step="0.01" min="0" defaultValue={editando?.preco_promocional || ''} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea name="descricao" defaultValue={editando?.descricao} rows={3} />
            </div>

            <div className="flex gap-6 py-2">
              <div className="flex items-center gap-2">
                <Switch checked={ativo} onCheckedChange={setAtivo} />
                <Label>Ativo na Loja</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={destaque} onCheckedChange={setDestaque} />
                <Label>Destaque na Home</Label>
              </div>
            </div>

            <div className="space-y-3 border-t pt-4">
              <Label>Imagens (Máx 4 — serão otimizadas automaticamente)</Label>
              <div className="flex flex-wrap gap-2">
                {imagens.map((img, i) => (
                  <div key={i} className="relative h-20 w-20 overflow-hidden rounded-md border">
                    <img src={img.preview} alt="Preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removerImagem(i)}
                      className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {processandoImagens && (
                  <div className="h-20 w-20 rounded-md border flex flex-col items-center justify-center gap-1 text-muted-foreground bg-muted/50">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-[10px]">Otimizando...</span>
                  </div>
                )}

                {imagens.length < 4 && !processandoImagens && (
                  <Button
                    type="button"
                    variant="outline"
                    className="h-20 w-20 flex-col gap-1 text-muted-foreground border-dashed"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-[10px]">Add Foto</span>
                  </Button>
                )}
              </div>
              <Input
                type="file"
                name="imagens"
                multiple
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImagensChange}
              />
              <p className="text-xs text-muted-foreground">
                As fotos do celular são otimizadas automaticamente antes do envio.
              </p>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setOpenForm(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={pending || salvando || processandoImagens}>
                {(pending || salvando) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {salvando ? 'Salvando...' : 'Salvar Produto'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL: EXCLUIR */}
      <Dialog open={Boolean(excluirId)} onOpenChange={(v) => !v && setExcluirId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir produto?</DialogTitle>
            <DialogDescription>
              Essa ação não pode ser desfeita e removerá o produto da loja.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExcluirId(null)} disabled={pending}>Cancelar</Button>
            <Button variant="destructive" onClick={handleExcluir} disabled={pending}>Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}