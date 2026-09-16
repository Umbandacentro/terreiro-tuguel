"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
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
import { Loader2, Star, X } from "lucide-react"
import { cn } from "@/lib/utils"

const TAGS_SUGERIDAS = [
  "saúde",
  "trabalho",
  "amor",
  "família",
  "financeiro",
  "espiritual",
  "proteção",
  "limpeza",
  "abertura de caminhos",
]

const schema = z.object({
  reserva_id: z.string().min(1, "Selecione o consulente"),
  medium_id: z.string().min(1, "Selecione o médium"),
  entidade_id: z.string().min(1, "Selecione a entidade"),
  cambone_id: z.string().min(1, "Selecione o cambone"),
  texto: z.string().min(1, "Digite o que a entidade falou"),
  orientacoes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

type MembroEscalado = {
  id: string
  funcao: string
  status: string
  membros: {
    id: string
    nome: string
    sexo: string | null
    email: string | null
    telefone: string | null
    pode_incorporar: boolean
    pode_cambonear: boolean
  } | null
}

type Membro = {
  id: string
  nome: string
  sexo: string | null
  pode_incorporar: boolean
  pode_cambonear: boolean
  is_admin: boolean
}

type Reserva = {
  id: string
  numero: number | null
  horario: string | null
  status: string
  observacoes: string | null
  consulentes: {
    id: string
    nome: string
    sexo: string | null
    telefone: string | null
    email: string | null
    prioridade: boolean
  } | null
}

type Entidade = {
  id: string
  nome: string
  linha: string | null
}

type MembroEntidade = {
  membro_id: string
  entidade_id: string
}

export function FormAtendimento({
  aberto,
  onFechar,
  onSalvo,
  giraId,
  reservaParaAtender,
  reservasElegiveis,
  escalados,
  todasEntidades,
  membroEntidades,
  todosMembros,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: () => void
  giraId: string
  reservaParaAtender: Reserva | null
  reservasElegiveis: Reserva[]
  escalados: MembroEscalado[]
  todasEntidades: Entidade[]
  membroEntidades: MembroEntidade[]
  todosMembros: Membro[]
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [meuMembroId, setMeuMembroId] = useState<string | null>(null)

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
      reserva_id: "",
      medium_id: "",
      entidade_id: "",
      cambone_id: "",
      texto: "",
      orientacoes: "",
    },
  })

  const reservaId = watch("reserva_id")
  const mediumId = watch("medium_id")
  const entidadeId = watch("entidade_id")
  const camboneId = watch("cambone_id")

  // Carrega meu membro_id (pra usar como cambone default)
  useEffect(() => {
    if (!aberto) return
    async function loadMe() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from("membros")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle()
      if (data) setMeuMembroId(data.id)
    }
    loadMe()
  }, [aberto])

  // Reset quando abre
  useEffect(() => {
    if (aberto) {
      if (reservaParaAtender) {
        setValue("reserva_id", reservaParaAtender.id)
      } else {
        setValue("reserva_id", "")
      }
      setValue("medium_id", "")
      setValue("entidade_id", "")
      setValue("cambone_id", meuMembroId ?? "")
      setValue("texto", "")
      setValue("orientacoes", "")
      setTags([])
      setTagInput("")
      setErro(null)
    }
  }, [aberto, reservaParaAtender, meuMembroId, setValue])

  // Lista de médiuns escalados (podem incorporar)
  const mediunsEscalados = escalados.filter(
    (e) => e.membros?.pode_incorporar && e.funcao === "medium"
  )

  // Cambones escalados
  const cambonesEscalados = escalados.filter(
    (e) => e.funcao === "cambone" || e.membros?.pode_cambonear
  )

  // Entidades do médium selecionado
  const entidadesDoMedium = mediumId
    ? todasEntidades.filter((ent) =>
        membroEntidades.some(
          (me) => me.membro_id === mediumId && me.entidade_id === ent.id
        )
      )
    : []

  // Reserva selecionada (pra mostrar o consulente)
  const reservaAtual = reservasElegiveis.find((r) => r.id === reservaId)

  function adicionarTag(tag: string) {
    const t = tag.trim().toLowerCase()
    if (!t || tags.includes(t)) return
    setTags([...tags, t])
    setTagInput("")
  }

  function removerTag(tag: string) {
    setTags(tags.filter((t) => t !== tag))
  }

  async function onSubmit(data: FormData) {
    setSalvando(true)
    setErro(null)

    const supabase = createClient()

    // Busca terreiro_id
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

    // Busca o consulente da reserva
    const reserva = reservasElegiveis.find((r) => r.id === data.reserva_id)
    if (!reserva?.consulentes) {
      setErro("Reserva inválida")
      setSalvando(false)
      return
    }

    // Cria o atendimento
    const { error: erroAtendimento } = await supabase
      .from("atendimentos")
      .insert({
        terreiro_id: meuMembro.terreiro_id,
        consulente_id: reserva.consulentes.id,
        medium_id: data.medium_id,
        entidade_id: data.entidade_id,
        cambone_id: data.cambone_id,
        gira_id: giraId,
        texto_atual: data.texto,
        orientacoes_atual: data.orientacoes || null,
        tags: tags,
        concluido: true,
        concluido_em: new Date().toISOString(),
      })

    if (erroAtendimento) {
      setErro(erroAtendimento.message)
      setSalvando(false)
      return
    }

    // Marca reserva como "atendeu"
    const { error: erroReserva } = await supabase
      .from("reservas")
      .update({ status: "atendeu" })
      .eq("id", data.reserva_id)

    if (erroReserva) {
      setErro("Atendimento salvo, mas falha ao atualizar reserva: " + erroReserva.message)
      setSalvando(false)
      return
    }

    setSalvando(false)
    onSalvo()
  }

  function handleFechar() {
    reset()
    setTags([])
    setErro(null)
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar atendimento</DialogTitle>
          <DialogDescription>
            Anote o que a entidade falou e as recomendações
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Consulente */}
          <div>
            <Label>Consulente *</Label>
            {reservaParaAtender ? (
              <div className="border rounded-md p-3 bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    {reservaParaAtender.consulentes?.nome}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Reserva nº{" "}
                    {reservaParaAtender.numero?.toString().padStart(3, "0")}
                  </p>
                </div>
                {reservaParaAtender.consulentes?.prioridade && (
                  <Badge className="bg-amber-500 text-white gap-1">
                    <Star className="h-3 w-3 fill-white" />
                    Prioritário
                  </Badge>
                )}
              </div>
            ) : (
              <Select
                value={reservaId ?? ""}
                onValueChange={(v) => setValue("reserva_id", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o consulente" />
                </SelectTrigger>
                <SelectContent>
                  {reservasElegiveis.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.numero?.toString().padStart(3, "0")} —{" "}
                      {r.consulentes?.nome}
                      {r.consulentes?.prioridade && " ⭐"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {errors.reserva_id && (
              <p className="text-xs text-red-500 mt-1">
                {errors.reserva_id.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Médium */}
            <div>
              <Label>Médium *</Label>
              <Select
                value={mediumId ?? ""}
                onValueChange={(v) => {
                  setValue("medium_id", v)
                  setValue("entidade_id", "")
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o médium" />
                </SelectTrigger>
                <SelectContent>
                  {mediunsEscalados.length === 0 ? (
                    <div className="p-2 text-xs text-muted-foreground">
                      Nenhum médium escalado nesta gira
                    </div>
                  ) : (
                    mediunsEscalados.map((m) => (
                      <SelectItem key={m.membros!.id} value={m.membros!.id}>
                        {m.membros!.nome}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.medium_id && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.medium_id.message}
                </p>
              )}
            </div>

            {/* Entidade */}
            <div>
              <Label>Entidade *</Label>
              <Select
                value={entidadeId ?? ""}
                onValueChange={(v) => setValue("entidade_id", v)}
                disabled={!mediumId}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      mediumId
                        ? "Selecione a entidade"
                        : "Escolha o médium primeiro"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {entidadesDoMedium.length === 0 ? (
                    <div className="p-2 text-xs text-muted-foreground">
                      {mediumId
                        ? "Este médium não tem entidades vinculadas"
                        : "Escolha o médium primeiro"}
                    </div>
                  ) : (
                    entidadesDoMedium.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.nome}
                        {e.linha && ` (${e.linha})`}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.entidade_id && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.entidade_id.message}
                </p>
              )}
            </div>

            {/* Cambone */}
            <div className="md:col-span-2">
              <Label>Cambone *</Label>
              <Select
                value={camboneId ?? ""}
                onValueChange={(v) => setValue("cambone_id", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o cambone" />
                </SelectTrigger>
                <SelectContent>
                  {cambonesEscalados.length === 0 ? (
                    <div className="p-2 text-xs text-muted-foreground">
                      Nenhum cambone escalado nesta gira
                    </div>
                  ) : (
                    cambonesEscalados.map((c) => (
                      <SelectItem key={c.membros!.id} value={c.membros!.id}>
                        {c.membros!.nome}
                        {meuMembroId === c.membros!.id && " (você)"}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.cambone_id && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.cambone_id.message}
                </p>
              )}
            </div>
          </div>

          {/* Texto do atendimento */}
          <div>
            <Label htmlFor="texto">O que a entidade falou *</Label>
            <Textarea
              id="texto"
              {...register("texto")}
              rows={5}
              placeholder="Digite ou use o microfone 🎤 do teclado do celular..."
            />
            {errors.texto && (
              <p className="text-xs text-red-500 mt-1">
                {errors.texto.message}
              </p>
            )}
          </div>

          {/* Recomendações */}
          <div>
            <Label htmlFor="orientacoes">Recomendações (o que fazer)</Label>
            <Textarea
              id="orientacoes"
              {...register("orientacoes")}
              rows={3}
              placeholder="Ex: comprar vela branca, rezar 3 Pai Nossos..."
            />
          </div>

          {/* Tags */}
          <div>
            <Label>Tags</Label>
            <div className="flex gap-2 mt-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Digite e aperte Enter"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    adicionarTag(tagInput)
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => adicionarTag(tagInput)}
                disabled={!tagInput.trim()}
              >
                Adicionar
              </Button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.map((t) => (
                  <Badge key={t} variant="secondary" className="gap-1">
                    {t}
                    <button
                      type="button"
                      onClick={() => removerTag(t)}
                      className="hover:bg-black/10 rounded-full"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1 mt-2">
              {TAGS_SUGERIDAS.filter((t) => !tags.includes(t))
                .slice(0, 5)
                .map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => adicionarTag(t)}
                    className="text-xs px-2 py-1 rounded-full border border-dashed hover:bg-accent"
                  >
                    + {t}
                  </button>
                ))}
            </div>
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
            <Button type="submit" disabled={salvando}>
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar e concluir
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}