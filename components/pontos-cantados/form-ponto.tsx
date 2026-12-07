"use client"

import { useState, useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import {
  uploadAudio,
  deletarImagem,
  pathFromUrl,
  formatarDuracao,
  detectarFonteAudio,
  urlEmbedYoutube,
  urlEmbedSoundcloud,
  validarUrlAudio,
  type FonteAudio,
} from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Loader2,
  Upload,
  X,
  Headphones,
  PlayCircle,
  Cloud,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Ponto, Entidade } from "./lista-pontos"

const schema = z.object({
  titulo: z.string().min(2, "Título muito curto"),
  linha: z.string().optional(),
  entidade_id: z.string().optional(),
  letra: z.string().optional(),
  ativo: z.boolean(),
})

type FormData = z.infer<typeof schema>

const ABAS: { valor: FonteAudio; label: string; icon: React.ElementType }[] = [
  { valor: "upload", label: "Upload", icon: Upload },
  { valor: "youtube", label: "YouTube", icon: PlayCircle },
  { valor: "soundcloud", label: "SoundCloud", icon: Cloud },
]

function Campo({
  label,
  htmlFor,
  erro,
  dica,
  children,
  obrigatorio,
}: {
  label: string
  htmlFor?: string
  erro?: string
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
      {dica && !erro && <p className="text-xs text-muted-foreground">{dica}</p>}
      {erro && <p className="text-xs text-red-500">{erro}</p>}
    </div>
  )
}

export function FormPonto({
  aberto,
  onFechar,
  onSalvo,
  pontoParaEditar,
  entidades,
  linhasDisponiveis,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (p: Ponto, editando: boolean) => void
  pontoParaEditar?: Ponto | null
  entidades: Entidade[]
  linhasDisponiveis: string[]
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [abaAudio, setAbaAudio] = useState<FonteAudio>("upload")

  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioPath, setAudioPath] = useState<string | null>(null)
  const [audioDuracao, setAudioDuracao] = useState<number | null>(null)
  const [enviandoAudio, setEnviandoAudio] = useState(false)
  const inputFileRef = useRef<HTMLInputElement>(null)

  const [linkExterno, setLinkExterno] = useState("")

  const editando = !!pontoParaEditar

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      titulo: "",
      linha: "",
      entidade_id: "",
      letra: "",
      ativo: true,
    },
  })

  const linha = watch("linha")
  const entidadeId = watch("entidade_id")
  const ativo = watch("ativo")

  const entidadesFiltradas = linha
    ? entidades.filter((e) => e.linha === linha)
    : entidades

  useEffect(() => {
    if (aberto && pontoParaEditar) {
      reset({
        titulo: pontoParaEditar.titulo,
        linha: pontoParaEditar.linha ?? "",
        entidade_id: pontoParaEditar.entidades?.[0]?.id ?? "",
        letra: pontoParaEditar.letra ?? "",
        ativo: pontoParaEditar.ativo,
      })

      const fonte =
        (pontoParaEditar.fonte_audio as FonteAudio) ||
        detectarFonteAudio(pontoParaEditar.audio_url ?? "") ||
        "upload"
      setAbaAudio(fonte)

      if (fonte === "upload") {
        setAudioUrl(pontoParaEditar.audio_url)
        setAudioPath(
          pontoParaEditar.audio_url
            ? pathFromUrl(pontoParaEditar.audio_url)
            : null
        )
        setAudioDuracao(pontoParaEditar.audio_duracao_seg)
        setLinkExterno("")
      } else {
        setLinkExterno(pontoParaEditar.audio_url ?? "")
        setAudioUrl(null)
        setAudioPath(null)
        setAudioDuracao(null)
      }
    } else if (aberto && !pontoParaEditar) {
      reset({
        titulo: "",
        linha: "",
        entidade_id: "",
        letra: "",
        ativo: true,
      })
      setAbaAudio("upload")
      setAudioUrl(null)
      setAudioPath(null)
      setAudioDuracao(null)
      setLinkExterno("")
    }
  }, [aberto, pontoParaEditar, reset])

  async function handleUploadAudio(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return

    setEnviandoAudio(true)
    setErro(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setErro("Usuário não autenticado")
      setEnviandoAudio(false)
      return
    }

    const { data: meuMembro } = await supabase
      .from("membros")
      .select("terreiro_id")
      .eq("user_id", user.id)
      .single()

    if (!meuMembro) {
      setErro("Terreiro não encontrado")
      setEnviandoAudio(false)
      return
    }

    const resultado = await uploadAudio(arquivo, meuMembro.terreiro_id)

    if (!resultado) {
      setErro("Erro ao enviar áudio (máx 10MB)")
      setEnviandoAudio(false)
      return
    }

    if (audioPath) {
      await deletarImagem(audioPath)
    }

    setAudioUrl(resultado.url)
    setAudioPath(resultado.path)
    setAudioDuracao(resultado.duracaoSeg)
    setEnviandoAudio(false)
  }

  async function handleRemoverAudio() {
    if (audioPath) {
      await deletarImagem(audioPath)
    }
    setAudioUrl(null)
    setAudioPath(null)
    setAudioDuracao(null)
    if (inputFileRef.current) {
      inputFileRef.current.value = ""
    }
  }

  function handleTrocarAba(novaAba: FonteAudio) {
    if (novaAba === abaAudio) return
    setAbaAudio(novaAba)
    setLinkExterno("")
  }

  async function onSubmit(data: FormData) {
    setSalvando(true)
    setErro(null)

    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setErro("Usuário não autenticado")
      setSalvando(false)
      return
    }

    const { data: meuMembro } = await supabase
      .from("membros")
      .select("terreiro_id")
      .eq("user_id", user.id)
      .single()

    if (!meuMembro) {
      setErro("Terreiro não encontrado")
      setSalvando(false)
      return
    }

    let audioUrlFinal: string | null = null
    let audioDuracaoFinal: number | null = null
    const fonteFinal: FonteAudio = abaAudio

    if (abaAudio === "upload") {
      audioUrlFinal = audioUrl
      audioDuracaoFinal = audioDuracao
    } else {
      if (linkExterno) {
        if (!validarUrlAudio(linkExterno, abaAudio)) {
          setErro(
            `Link inválido para ${
              abaAudio === "youtube" ? "YouTube" : "SoundCloud"
            }`
          )
          setSalvando(false)
          return
        }
        audioUrlFinal = linkExterno
      }
    }

    if (
      editando &&
      pontoParaEditar &&
      pontoParaEditar.audio_url &&
      pontoParaEditar.fonte_audio === "upload" &&
      abaAudio !== "upload"
    ) {
      const pathAntigo = pathFromUrl(pontoParaEditar.audio_url)
      if (pathAntigo) await deletarImagem(pathAntigo)
    }

    const payload = {
      titulo: data.titulo,
      linha: data.linha || null,
      entidade_relacionada_id: data.entidade_id || null,
      letra: data.letra || null,
      audio_url: audioUrlFinal,
      audio_duracao_seg: audioDuracaoFinal,
      fonte_audio: fonteFinal,
      ativo: data.ativo,
    }

    let pontoSalvo: Ponto

    if (editando && pontoParaEditar) {
      const { data: atualizado, error } = await supabase
        .from("pontos_cantados")
        .update(payload)
        .eq("id", pontoParaEditar.id)
        .select(`
          id, titulo, letra, linha, audio_url, audio_duracao_seg, fonte_audio, ativo,
          entidades:entidade_relacionada_id (id, nome, linha)
        `)
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      pontoSalvo = atualizado as Ponto
    } else {
      const { data: novo, error } = await supabase
        .from("pontos_cantados")
        .insert({
          ...payload,
          terreiro_id: meuMembro.terreiro_id,
        })
        .select(`
          id, titulo, letra, linha, audio_url, audio_duracao_seg, fonte_audio, ativo,
          entidades:entidade_relacionada_id (id, nome, linha)
        `)
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      pontoSalvo = novo as Ponto
    }

    setSalvando(false)
    reset()
    setAbaAudio("upload")
    setAudioUrl(null)
    setAudioPath(null)
    setAudioDuracao(null)
    setLinkExterno("")
    onSalvo(pontoSalvo, editando)
  }

  function handleFechar() {
    reset()
    setErro(null)
    setAbaAudio("upload")
    setAudioUrl(null)
    setAudioPath(null)
    setAudioDuracao(null)
    setLinkExterno("")
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {editando ? "Editar ponto" : "Novo ponto cantado"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados do ponto"
              : "Cadastre um ponto com letra e áudio (opcional)"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
          {/* IDENTIFICAÇÃO */}
          <div className="space-y-4">
            <Campo
              label="Título"
              htmlFor="titulo"
              erro={errors.titulo?.message}
              obrigatorio
            >
              <Input
                id="titulo"
                {...register("titulo")}
                placeholder="Ex: Ponto de Ogum"
                className="h-11 text-base"
              />
            </Campo>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Campo label="Linha">
                <Select
                  value={linha || "__nenhuma__"}
                  onValueChange={(v) => {
                    setValue("linha", v === "__nenhuma__" ? "" : v)
                    setValue("entidade_id", "")
                  }}
                >
                  <SelectTrigger className="h-11 text-base">
                    <SelectValue placeholder="Selecione a linha" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__nenhuma__">
                      <span className="text-muted-foreground">Sem linha</span>
                    </SelectItem>
                    {linhasDisponiveis.length === 0 ? (
                      <div className="p-2 text-xs text-muted-foreground">
                        Cadastre entidades primeiro para ter linhas
                      </div>
                    ) : (
                      linhasDisponiveis.map((l) => (
                        <SelectItem key={l} value={l}>
                          {l}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </Campo>

              <Campo label="Entidade relacionada">
                <Select
                  value={entidadeId || "__nenhuma__"}
                  onValueChange={(v) =>
                    setValue("entidade_id", v === "__nenhuma__" ? "" : v)
                  }
                >
                  <SelectTrigger className="h-11 text-base">
                    <SelectValue placeholder="Selecione a entidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__nenhuma__">
                      <span className="text-muted-foreground">
                        Sem entidade específica
                      </span>
                    </SelectItem>
                    {entidadesFiltradas.length === 0 ? (
                      <div className="p-2 text-xs text-muted-foreground">
                        {linha
                          ? `Nenhuma entidade da linha "${linha}"`
                          : "Nenhuma entidade cadastrada"}
                      </div>
                    ) : (
                      entidadesFiltradas.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.nome}
                          {e.linha && ` (${e.linha})`}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </Campo>
            </div>
          </div>

          {/* LETRA */}
          <div className="border-t pt-5">
            <Campo
              label="Letra do ponto"
              htmlFor="letra"
              dica="Cole a letra completa. Quebras de linha são preservadas."
            >
              <Textarea
                id="letra"
                {...register("letra")}
                rows={8}
                placeholder="Cole aqui a letra do ponto..."
                className="font-mono text-sm resize-none"
              />
            </Campo>
          </div>

          {/* ÁUDIO */}
          <div className="border-t pt-5">
            <Label className="text-sm font-medium">Áudio (opcional)</Label>

            <div className="flex gap-1 mt-2 mb-3 border rounded-lg p-1 bg-muted/30">
              {ABAS.map((aba) => {
                const Icon = aba.icon
                const ativa = abaAudio === aba.valor
                return (
                  <button
                    key={aba.valor}
                    type="button"
                    onClick={() => handleTrocarAba(aba.valor)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-2 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors",
                      ativa
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{aba.label}</span>
                  </button>
                )
              })}
            </div>

            {abaAudio === "upload" && (
              <>
                {audioUrl ? (
                  <div className="space-y-2 border rounded-lg p-3 bg-muted/30">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Headphones className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {audioDuracao ? formatarDuracao(audioDuracao) : "Áudio"}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoverAudio}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Remover
                      </Button>
                    </div>
                    {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                    <audio
                      controls
                      preload="metadata"
                      className="w-full h-10"
                      src={audioUrl}
                    >
                      Seu navegador não suporta áudio.
                    </audio>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => inputFileRef.current?.click()}
                      disabled={enviandoAudio}
                      className="w-full h-10"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Trocar áudio
                    </Button>
                  </div>
                ) : (
                  <div>
                    <input
                      ref={inputFileRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleUploadAudio}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => inputFileRef.current?.click()}
                      disabled={enviandoAudio}
                      className="w-full h-11"
                    >
                      {enviandoAudio ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Enviando áudio...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Escolher arquivo de áudio
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      MP3, M4A, WAV, OGG. Máx 10MB.
                    </p>
                  </div>
                )}
              </>
            )}

            {abaAudio === "youtube" && (
              <div className="space-y-2">
                <Input
                  value={linkExterno}
                  onChange={(e) => setLinkExterno(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="h-11 text-base"
                  inputMode="url"
                />
                <p className="text-xs text-muted-foreground">
                  Cole o link do vídeo. Aceita youtube.com/watch, youtu.be e
                  shorts.
                </p>

                {linkExterno && validarUrlAudio(linkExterno, "youtube") && (
                  <div className="border rounded-lg p-2 bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-2">
                      Preview:
                    </p>
                    <div className="aspect-video w-full rounded overflow-hidden bg-black">
                      <iframe
                        src={urlEmbedYoutube(linkExterno) || ""}
                        title="Preview"
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}

                {linkExterno && !validarUrlAudio(linkExterno, "youtube") && (
                  <p className="text-xs text-amber-600">
                    ⚠️ Link não parece ser do YouTube
                  </p>
                )}
              </div>
            )}

            {abaAudio === "soundcloud" && (
              <div className="space-y-2">
                <Input
                  value={linkExterno}
                  onChange={(e) => setLinkExterno(e.target.value)}
                  placeholder="https://soundcloud.com/..."
                  className="h-11 text-base"
                  inputMode="url"
                />
                <p className="text-xs text-muted-foreground">
                  Cole o link da faixa ou playlist do SoundCloud.
                </p>

                {linkExterno && validarUrlAudio(linkExterno, "soundcloud") && (
                  <div className="border rounded-lg p-2 bg-muted/30">
                    <p className="text-xs text-muted-foreground mb-2">
                      Preview:
                    </p>
                    <iframe
                      width="100%"
                      height="120"
                      scrolling="no"
                      frameBorder="no"
                      allow="autoplay"
                      src={urlEmbedSoundcloud(linkExterno) || ""}
                      title="Preview"
                    />
                  </div>
                )}

                {linkExterno && !validarUrlAudio(linkExterno, "soundcloud") && (
                  <p className="text-xs text-amber-600">
                    ⚠️ Link não parece ser do SoundCloud
                  </p>
                )}
              </div>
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
                  Ponto ativo
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Desmarque para ocultar (sem deletar)
                </p>
              </div>
              <Switch
                id="ativo"
                checked={ativo}
                onCheckedChange={(v) => setValue("ativo", v)}
              />
            </div>
          </div>

          {erro && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
              {erro}
            </div>
          )}

          <DialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleFechar}
              className="w-full sm:w-auto h-11"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={salvando || enviandoAudio}
              className="w-full sm:w-auto h-11"
            >
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editando ? "Salvar alterações" : "Cadastrar ponto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}