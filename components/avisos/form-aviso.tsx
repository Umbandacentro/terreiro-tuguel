"use client"

import { useState, useEffect, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { uploadImagem, deletarImagem } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Loader2, Upload, X, Image as ImageIcon } from "lucide-react"
import { toast } from "sonner"
import { salvarAviso } from "@/lib/actions/avisos"
import type { Aviso } from "./lista-avisos"

function isoParaDatetimeLocal(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => n.toString().padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function datetimeLocalParaIso(local: string): string {
  return new Date(local).toISOString()
}

export function FormAviso({
  aberto,
  onFechar,
  onSalvo,
  avisoParaEditar,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (a: Aviso, ehEdicao: boolean) => void
  avisoParaEditar: Aviso | null
}) {
  const [titulo, setTitulo] = useState("")
  const [mensagem, setMensagem] = useState("")
  const [imagemUrl, setImagemUrl] = useState<string | null>(null)
  const [imagemPath, setImagemPath] = useState<string | null>(null)
  const [ativo, setAtivo] = useState(true)
  const [dataInicio, setDataInicio] = useState("")
  const [dataFim, setDataFim] = useState("")
  const [temDataFim, setTemDataFim] = useState(false)

  const [enviandoImagem, setEnviandoImagem] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const inputFileRef = useRef<HTMLInputElement>(null)
  const editando = !!avisoParaEditar

  useEffect(() => {
    if (aberto && avisoParaEditar) {
      setTitulo(avisoParaEditar.titulo)
      setMensagem(avisoParaEditar.mensagem ?? "")
      setImagemUrl(avisoParaEditar.imagem_url)
      setImagemPath(avisoParaEditar.imagem_storage_path)
      setAtivo(avisoParaEditar.ativo)
      setDataInicio(isoParaDatetimeLocal(avisoParaEditar.data_inicio))
      if (avisoParaEditar.data_fim) {
        setTemDataFim(true)
        setDataFim(isoParaDatetimeLocal(avisoParaEditar.data_fim))
      } else {
        setTemDataFim(false)
        setDataFim("")
      }
    } else if (aberto && !avisoParaEditar) {
      const agora = new Date()
      const pad = (n: number) => n.toString().padStart(2, "0")
      const local = `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(agora.getDate())}T${pad(agora.getHours())}:${pad(agora.getMinutes())}`

      setTitulo("")
      setMensagem("")
      setImagemUrl(null)
      setImagemPath(null)
      setAtivo(true)
      setDataInicio(local)
      setDataFim("")
      setTemDataFim(false)
    }
    setErro(null)
  }, [aberto, avisoParaEditar])

  async function handleUploadImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return

    setEnviandoImagem(true)
    setErro(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setErro("Usuário não autenticado")
      setEnviandoImagem(false)
      return
    }

    const { data: meuMembro } = await supabase
      .from("membros")
      .select("terreiro_id")
      .eq("user_id", user.id)
      .single()

    if (!meuMembro) {
      setErro("Terreiro não encontrado")
      setEnviandoImagem(false)
      return
    }

    const resultado = await uploadImagem(
      arquivo,
      "avisos",
      meuMembro.terreiro_id
    )

    if (!resultado) {
      setErro("Erro ao enviar imagem")
      setEnviandoImagem(false)
      return
    }

    if (imagemPath) {
      await deletarImagem(imagemPath)
    }

    setImagemUrl(resultado.url)
    setImagemPath(resultado.path)
    setEnviandoImagem(false)
  }

  async function handleRemoverImagem() {
    if (imagemPath) {
      await deletarImagem(imagemPath)
    }
    setImagemUrl(null)
    setImagemPath(null)
    if (inputFileRef.current) inputFileRef.current.value = ""
  }

  async function handleSalvar() {
    if (!titulo.trim()) {
      setErro("Título é obrigatório")
      return
    }

    if (temDataFim && !dataFim) {
      setErro("Preencha a data de término ou desmarque a opção")
      return
    }

    setSalvando(true)
    setErro(null)

    const res = await salvarAviso({
      id: avisoParaEditar?.id,
      titulo,
      mensagem: mensagem.trim() || null,
      imagem_url: imagemUrl,
      imagem_storage_path: imagemPath,
      ativo,
      data_inicio: datetimeLocalParaIso(dataInicio),
      data_fim: temDataFim && dataFim ? datetimeLocalParaIso(dataFim) : null,
    })

    setSalvando(false)

    if (!res.ok) {
      setErro(res.erro ?? "Erro ao salvar")
      return
    }

    toast.success(editando ? "Aviso atualizado" : "Aviso criado")

    const agora = new Date().toISOString()
    const avisoSalvo: Aviso = {
      id: res.id!,
      titulo,
      mensagem: mensagem.trim() || null,
      imagem_url: imagemUrl,
      imagem_storage_path: imagemPath,
      ativo,
      data_inicio: datetimeLocalParaIso(dataInicio),
      data_fim:
        temDataFim && dataFim ? datetimeLocalParaIso(dataFim) : null,
      criado_em: avisoParaEditar?.criado_em ?? agora,
    }

    onSalvo(avisoSalvo, editando)
  }

  function handleFechar() {
    if (salvando || enviandoImagem) return
    setErro(null)
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && handleFechar()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editando ? "Editar aviso" : "Novo aviso"}
          </DialogTitle>
          <DialogDescription>
            Aparece como popup para quem entra no app
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label htmlFor="titulo">Título *</Label>
            <Input
              id="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex: 🎉 Festa de Ogum"
              disabled={salvando}
            />
          </div>

          <div>
            <Label htmlFor="mensagem">Mensagem</Label>
            <Textarea
              id="mensagem"
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              rows={4}
              placeholder="Ex: Dia 23/04 às 20h. Traga sua roupa branca e sua guia."
              disabled={salvando}
            />
          </div>

          <div>
            <Label>Imagem (opcional)</Label>
            <div className="mt-2 flex items-start gap-3">
              <div className="w-32 h-32 border rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
                {imagemUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagemUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  ref={inputFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImagem}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => inputFileRef.current?.click()}
                    disabled={enviandoImagem || salvando}
                  >
                    {enviandoImagem ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        {imagemUrl ? "Trocar" : "Escolher imagem"}
                      </>
                    )}
                  </Button>
                  {imagemUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoverImagem}
                      disabled={salvando}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remover
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Cartaz, flyer ou foto do evento
                </p>
              </div>
            </div>
          </div>

          <div className="border-t pt-4 space-y-3">
            <div>
              <Label htmlFor="data_inicio">Mostrar a partir de *</Label>
              <Input
                id="data_inicio"
                type="datetime-local"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                disabled={salvando}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="tem-fim" className="cursor-pointer">
                Definir data de término
              </Label>
              <Switch
                id="tem-fim"
                checked={temDataFim}
                onCheckedChange={setTemDataFim}
                disabled={salvando}
              />
            </div>

            {temDataFim && (
              <div>
                <Label htmlFor="data_fim">Some em *</Label>
                <Input
                  id="data_fim"
                  type="datetime-local"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  disabled={salvando}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Depois dessa data, o aviso para de aparecer sozinho
                </p>
              </div>
            )}
          </div>

          <div className="border-t pt-4 flex items-center justify-between">
            <div>
              <Label htmlFor="ativo" className="cursor-pointer">
                Aviso ativo
              </Label>
              <p className="text-xs text-muted-foreground">
                Desmarque pra esconder sem deletar
              </p>
            </div>
            <Switch
              id="ativo"
              checked={ativo}
              onCheckedChange={setAtivo}
              disabled={salvando}
            />
          </div>

          {erro && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
              {erro}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={handleFechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button
            onClick={handleSalvar}
            disabled={salvando || enviandoImagem || !titulo.trim()}
          >
            {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {editando ? "Salvar" : "Criar aviso"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}