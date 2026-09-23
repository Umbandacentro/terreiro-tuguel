"use client"

import { useState, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { uploadImagem, deletarImagem } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Loader2, Upload, X, Image as ImageIcon, Save } from "lucide-react"
import { salvarSobre } from "@/lib/actions/sobre"

type SobreInicial = {
  titulo: string | null
  historia: string | null
  imagem_url: string | null
  imagem_storage_path: string | null
} | null

export function SecaoSobre({ inicial }: { inicial: SobreInicial }) {
  const [titulo, setTitulo] = useState(inicial?.titulo ?? "")
  const [historia, setHistoria] = useState(inicial?.historia ?? "")
  const [imagemUrl, setImagemUrl] = useState<string | null>(
    inicial?.imagem_url ?? null
  )
  const [imagemPath, setImagemPath] = useState<string | null>(
    inicial?.imagem_storage_path ?? null
  )
  const [enviandoImagem, setEnviandoImagem] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const inputFileRef = useRef<HTMLInputElement>(null)

  async function handleUploadImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return

    setEnviandoImagem(true)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setEnviandoImagem(false)
      return
    }

    const { data: meuMembro } = await supabase
      .from("membros")
      .select("terreiro_id")
      .eq("user_id", user.id)
      .single()

    if (!meuMembro) {
      toast.error("Terreiro não encontrado")
      setEnviandoImagem(false)
      return
    }

    const resultado = await uploadImagem(
      arquivo,
      "sobre",
      meuMembro.terreiro_id
    )

    if (!resultado) {
      toast.error("Erro ao enviar imagem")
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
    setSalvando(true)

    const res = await salvarSobre({
      titulo,
      historia,
      imagem_url: imagemUrl,
      imagem_storage_path: imagemPath,
    })

    setSalvando(false)

    if (res.ok) {
      toast.success("História salva!")
    } else {
      toast.error(res.erro ?? "Erro ao salvar")
    }
  }

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-amber-100 p-2 shrink-0">
          <ImageIcon className="h-5 w-5 text-amber-700" />
        </div>
        <div className="flex-1">
          <Label className="font-semibold">Sobre o Terreiro</Label>
          <p className="text-sm text-muted-foreground mt-1">
            Escreva a história da casa e suba uma imagem. Aparece publicamente
            em <code className="bg-muted px-1 rounded">/sobre</code> — qualquer
            pessoa vê, logada ou não.
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div>
          <Label htmlFor="sobre-titulo">Título (opcional)</Label>
          <Input
            id="sobre-titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex: Terreiro Só Toyota — desde 1998"
            disabled={salvando}
          />
        </div>

        <div>
          <Label htmlFor="sobre-historia">História</Label>
          <Textarea
            id="sobre-historia"
            value={historia}
            onChange={(e) => setHistoria(e.target.value)}
            rows={12}
            placeholder="Conte a história do terreiro, como começou, quem fundou, a tradição, a missão..."
            disabled={salvando}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Aceita quebras de linha. Escreva com calma.
          </p>
        </div>

        <div>
          <Label>Imagem de destaque (opcional)</Label>
          <div className="mt-2 flex items-start gap-3">
            <div className="w-40 h-40 border rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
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
                      {imagemUrl ? "Trocar imagem" : "Escolher imagem"}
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
                Foto do terreiro, do altar, ou imagem simbólica
              </p>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <Button
            onClick={handleSalvar}
            disabled={salvando || enviandoImagem}
          >
            {salvando ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Salvar história
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}