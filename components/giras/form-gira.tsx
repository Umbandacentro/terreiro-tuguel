"use client"

import { useState, useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { um } from "@/lib/supabase/normalizar"
import { uploadImagem, pathFromUrl, deletarImagem } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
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
import { Loader2, Upload, X, Image as ImageIcon, Plus } from "lucide-react"
import type { Gira, Orixa } from "./lista-giras"

const TIPOS = [
  "Gira de Atendimento",
  "Gira de Desenvolvimento",
  "Festa de Orixá",
  "Gira de Exu/Pombagira",
  "Batizado",
  "Casamento",
  "Outra",
] as const

const STATUS = [
  "planejada",
  "aberta",
  "lotada",
  "realizada",
  "cancelada",
] as const

const LINHAS_SUGERIDAS = [
  "Caboclo",
  "Preto-Velho",
  "Criança (Erê)",
  "Exu",
  "Pombagira",
  "Boiadeiro",
  "Marinheiro",
  "Baiano",
  "Cigano",
  "Malandro",
  "Mestre",
]

const schema = z.object({
  titulo: z.string().min(2, "Título muito curto"),
  data: z.string().min(1, "Data obrigatória"),
  hora_inicio: z.string().min(1, "Hora de início obrigatória"),
  hora_fim: z.string().optional(),
  local: z.string().optional(),
  tipo: z.string().min(1, "Selecione o tipo"),
  tipo_outra: z.string().optional(),
  orixa_id: z.string().optional(),
  capacidade_atendimentos: z.string().optional(),
  status: z.string(),
  observacoes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function FormGira({
  aberto,
  onFechar,
  onSalvo,
  giraParaEditar,
  orixas,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (g: Gira, editando: boolean) => void
  giraParaEditar?: Gira | null
  orixas: Orixa[]
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [imagemUrl, setImagemUrl] = useState<string | null>(null)
  const [imagemPath, setImagemPath] = useState<string | null>(null)
  const [enviandoImagem, setEnviandoImagem] = useState(false)
  const [linhas, setLinhas] = useState<string[]>([])
  const [linhaInput, setLinhaInput] = useState("")
  const inputFileRef = useRef<HTMLInputElement>(null)

  const editando = !!giraParaEditar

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
      data: "",
      hora_inicio: "",
      hora_fim: "",
      local: "",
      tipo: "",
      tipo_outra: "",
      orixa_id: "",
      capacidade_atendimentos: "",
      status: "planejada",
      observacoes: "",
    },
  })

  const tipo = watch("tipo")
  const orixaId = watch("orixa_id")
  const status = watch("status")

  useEffect(() => {
    if (aberto && giraParaEditar) {
      reset({
        titulo: giraParaEditar.titulo,
        data: giraParaEditar.data,
        hora_inicio: giraParaEditar.hora_inicio.substring(0, 5),
        hora_fim: giraParaEditar.hora_fim?.substring(0, 5) ?? "",
        local: giraParaEditar.local ?? "",
        tipo: giraParaEditar.tipo ?? "",
        tipo_outra: "",
        orixa_id: giraParaEditar.orixa_id ?? "",
        capacidade_atendimentos:
          giraParaEditar.capacidade_atendimentos?.toString() ?? "",
        status: giraParaEditar.status,
        observacoes: giraParaEditar.observacoes ?? "",
      })
      setLinhas(giraParaEditar.linhas_dedicadas ?? [])
      setImagemUrl(giraParaEditar.imagem_divulgacao_url)
      setImagemPath(
        giraParaEditar.imagem_divulgacao_url
          ? pathFromUrl(giraParaEditar.imagem_divulgacao_url)
          : null
      )
    } else if (aberto && !giraParaEditar) {
      reset({
        titulo: "",
        data: "",
        hora_inicio: "",
        hora_fim: "",
        local: "",
        tipo: "",
        tipo_outra: "",
        orixa_id: "",
        capacidade_atendimentos: "",
        status: "planejada",
        observacoes: "",
      })
      setLinhas([])
      setImagemUrl(null)
      setImagemPath(null)
    }
    setLinhaInput("")
  }, [aberto, giraParaEditar, reset])

  function adicionarLinha(valor: string) {
    const v = valor.trim()
    if (!v || linhas.includes(v)) return
    setLinhas([...linhas, v])
    setLinhaInput("")
  }

  function removerLinha(l: string) {
    setLinhas(linhas.filter((x) => x !== l))
  }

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
      "giras",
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
    if (inputFileRef.current) {
      inputFileRef.current.value = ""
    }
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

    const tipoFinal =
      data.tipo === "Outra" && data.tipo_outra ? data.tipo_outra : data.tipo

    const payload = {
      titulo: data.titulo,
      data: data.data,
      hora_inicio: data.hora_inicio,
      hora_fim: data.hora_fim || null,
      local: data.local || null,
      tipo: tipoFinal,
      orixa_id: data.orixa_id || null,
      linhas_dedicadas: linhas,
      imagem_divulgacao_url: imagemUrl,
      imagem_storage_path: imagemPath,
      capacidade_atendimentos: data.capacidade_atendimentos
        ? parseInt(data.capacidade_atendimentos)
        : null,
      status: data.status,
      observacoes: data.observacoes || null,
    }

    let giraSalva: Gira

    if (editando && giraParaEditar) {
      const { data: atualizada, error } = await supabase
        .from("giras")
        .update(payload)
        .eq("id", giraParaEditar.id)
        .select(`
          id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
          capacidade_atendimentos, imagem_divulgacao_url, observacoes, orixa_id,
          linhas_dedicadas,
          orixas:orixa_id (id, nome, imagem_url)
        `)
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }

      // Normaliza: Supabase retorna relação como array, tipo espera objeto
      giraSalva = {
        ...(atualizada as unknown as Gira),
        orixas: um(atualizada.orixas),
      }
    } else {
      const { data: nova, error } = await supabase
        .from("giras")
        .insert({
          ...payload,
          terreiro_id: meuMembro.terreiro_id,
        })
        .select(`
          id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
          capacidade_atendimentos, imagem_divulgacao_url, observacoes, orixa_id,
          linhas_dedicadas,
          orixas:orixa_id (id, nome, imagem_url)
        `)
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }

      // Normaliza: Supabase retorna relação como array, tipo espera objeto
      giraSalva = {
        ...(nova as unknown as Gira),
        orixas: um(nova.orixas),
      }
    }

    setSalvando(false)
    reset()
    setLinhas([])
    setImagemUrl(null)
    setImagemPath(null)
    onSalvo(giraSalva, editando)
  }

  function handleFechar() {
    reset()
    setLinhas([])
    setErro(null)
    setImagemUrl(null)
    setImagemPath(null)
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editando ? "Editar gira" : "Nova gira"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados da gira"
              : "Cadastre uma nova gira ou evento do terreiro"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Imagem de divulgação</Label>
            <div className="mt-2 flex items-start gap-4">
              <div className="w-32 h-32 border rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
                {imagemUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagemUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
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
                    disabled={enviandoImagem}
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
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remover
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Imagem pra divulgar a gira (cartaz, flyer, etc)
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="titulo">Título *</Label>
              <Input
                id="titulo"
                {...register("titulo")}
                placeholder="Ex: Gira de Ogum"
              />
              {errors.titulo && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.titulo.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="data">Data *</Label>
              <Input id="data" type="date" {...register("data")} />
              {errors.data && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.data.message}
                </p>
              )}
            </div>

            <div>
              <Label>Orixá homenageado</Label>
              <Select
                value={orixaId || "__nenhum__"}
                onValueChange={(v) =>
                  setValue("orixa_id", v === "__nenhum__" ? "" : v)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__nenhum__">
                    <span className="text-muted-foreground">
                      Sem homenagem
                    </span>
                  </SelectItem>
                  {orixas.length === 0 ? (
                    <div className="p-2 text-xs text-muted-foreground">
                      Nenhum orixá cadastrado
                    </div>
                  ) : (
                    orixas.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.nome}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="hora_inicio">Hora de início *</Label>
              <Input
                id="hora_inicio"
                type="time"
                {...register("hora_inicio")}
              />
              {errors.hora_inicio && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.hora_inicio.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="hora_fim">Hora de término</Label>
              <Input id="hora_fim" type="time" {...register("hora_fim")} />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="local">Local</Label>
              <Input
                id="local"
                {...register("local")}
                placeholder="Ex: Terreiro Sede"
              />
            </div>

            <div>
              <Label>Tipo *</Label>
              <Select
                value={tipo || ""}
                onValueChange={(v) => setValue("tipo", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {TIPOS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.tipo && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.tipo.message}
                </p>
              )}
            </div>

            {tipo === "Outra" && (
              <div>
                <Label htmlFor="tipo_outra">Qual tipo? *</Label>
                <Input
                  id="tipo_outra"
                  {...register("tipo_outra")}
                  placeholder="Ex: Gira de Cura"
                />
              </div>
            )}

            <div>
              <Label>Status</Label>
              <Select
                value={status || "planejada"}
                onValueChange={(v) => setValue("status", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="capacidade_atendimentos">
                Capacidade de atendimentos
              </Label>
              <Input
                id="capacidade_atendimentos"
                type="number"
                {...register("capacidade_atendimentos")}
                placeholder="Ex: 150"
              />
            </div>
          </div>

          {/* Linhas dedicadas */}
          <div className="border-t pt-4">
            <Label>Linhas dedicadas</Label>
            <p className="text-xs text-muted-foreground mb-2">
              Ex: Gira de Pretos-Velhos, Gira de Exu e Pombagira. Usado pra
              convidar médiuns que incorporam entidades dessa(s) linha(s).
            </p>

            <div className="flex gap-2">
              <Input
                value={linhaInput}
                onChange={(e) => setLinhaInput(e.target.value)}
                placeholder="Digite ou escolha uma linha"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    adicionarLinha(linhaInput)
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => adicionarLinha(linhaInput)}
                disabled={!linhaInput.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {linhas.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {linhas.map((l) => (
                  <Badge key={l} variant="secondary" className="gap-1">
                    {l}
                    <button
                      type="button"
                      onClick={() => removerLinha(l)}
                      className="hover:bg-black/10 rounded-full"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1 mt-2">
              {LINHAS_SUGERIDAS.filter((l) => !linhas.includes(l))
                .slice(0, 6)
                .map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => adicionarLinha(l)}
                    className="text-xs px-2 py-1 rounded-full border border-dashed hover:bg-accent"
                  >
                    + {l}
                  </button>
                ))}
            </div>
          </div>

          <div className="border-t pt-4">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              {...register("observacoes")}
              rows={3}
              placeholder="Informações adicionais..."
            />
          </div>

          {erro && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
              {erro}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleFechar}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando || enviandoImagem}>
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editando ? "Salvar alterações" : "Criar gira"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}