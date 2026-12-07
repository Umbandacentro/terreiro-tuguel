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

function Campo({
  label,
  htmlFor,
  dica,
  children,
  obrigatorio,
}: {
  label: string
  htmlFor?: string
  dica?: string
  children: React.ReactNode
  obrigatorio?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {obrigatorio && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {dica && <p className="text-xs text-muted-foreground">{dica}</p>}
    </div>
  )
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
      data_fim: temDataFim && dataFim ? datetimeLocalParaIso(dataFim) : null,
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
      <DialogContent className="w-[calc(100vw-1rem)] max-w-lg max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {editando ? "Editar aviso" : "Novo aviso"}
          </DialogTitle>
          <DialogDescription>
            Aparece como popup para quem entra no app
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* IDENTIFICAÇÃO */}
          <div className="space-y-4">
            <Campo label="Título" htmlFor="titulo" obrigatorio>
              <Input
                id="titulo"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: 🎉 Festa de Ogum"
                disabled={salvando}
                className="h-11 text-base"
              />
            </Campo>

            <Campo label="Mensagem" htmlFor="mensagem">
              <Textarea
                id="mensagem"
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                rows={4}
                placeholder="Ex: Dia 23/04 às 20h. Traga sua roupa branca e sua guia."
                disabled={salvando}
                className="text-base resize-none"
              />
            </Campo>
          </div>

          {/* IMAGEM */}
          <div className="border-t pt-5">
            <Label className="text-sm font-medium">Imagem (opcional)</Label>
            <div className="mt-2 flex flex-col sm:flex-row items-start gap-4">
              <div className="w-full sm:w-32 h-32 border rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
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
              <div className="flex-1 space-y-2 w-full">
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
                    className="h-10"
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
                      className="h-10"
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

          {/* PERÍODO */}
          <div className="border-t pt-5 space-y-4">
            <Campo
              label="Mostrar a partir de"
              htmlFor="data_inicio"
              dica="Quando o aviso começa a aparecer"
              obrigatorio
            >
              <Input
                id="data_inicio"
                type="datetime-local"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                disabled={salvando}
                className="h-11 text-base"
              />
            </Campo>

            <div className="flex items-center justify-between gap-3 rounded-lg border p-3.5">
              <div>
                <Label
                  htmlFor="tem-fim"
                  className="text-sm font-medium cursor-pointer"
                >
                  Definir data de término
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Some sozinho depois dessa data
                </p>
              </div>
              <Switch
                id="tem-fim"
                checked={temDataFim}
                onCheckedChange={setTemDataFim}
                disabled={salvando}
              />
            </div>

            {temDataFim && (
              <Campo
                label="Some em"
                htmlFor="data_fim"
                dica="Depois dessa data, o aviso para de aparecer sozinho"
                obrigatorio
              >
                <Input
                  id="data_fim"
                  type="datetime-local"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  disabled={salvando}
                  className="h-11 text-base"
                />
              </Campo>
            )}
          </div>

          {/* ATIVO */}
          <div className="border-t pt-5">
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3.5">
              <div>
                <Label
                  htmlFor="ativo"
                  className="text-sm font-medium cursor-pointer"
                >
                  Aviso ativo
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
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
          </div>

          {erro && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
              {erro}
            </div>
          )}
        </div>

        <DialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-2">
          <Button
            variant="outline"
            onClick={handleFechar}
            disabled={salvando}
            className="w-full sm:w-auto h-11"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSalvar}
            disabled={salvando || enviandoImagem || !titulo.trim()}
            className="w-full sm:w-auto h-11"
          >
            {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {editando ? "Salvar alterações" : "Criar aviso"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}