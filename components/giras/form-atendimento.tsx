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
import {
  Loader2,
  Star,
  X,
  Pencil,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react"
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

const NIVEIS_LGPD = [
  {
    valor: "completo",
    label: "Completo",
    desc: "Autorizo armazenar dados e histórico de atendimentos",
  },
  {
    valor: "parcial",
    label: "Parcial",
    desc: "Autorizo armazenar apenas meus dados de contato (sem atendimentos)",
  },
  {
    valor: "negado",
    label: "Negado",
    desc: "Não autorizo armazenar histórico de atendimentos",
  },
]

const schema = z.object({
  reserva_id: z.string().optional(),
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
    motivo_prioridade: string | null
    consentimento_nivel: string | null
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

type Atendimento = {
  id: string
  data_hora: string
  texto_atual: string | null
  orientacoes_atual: string | null
  tags: string[] | null
  concluido: boolean
  concluido_em: string | null
  consulente: { id: string; nome: string } | null
  medium: { id: string; nome: string } | null
  entidade: { id: string; nome: string; linha: string | null } | null
  cambone: { id: string; nome: string } | null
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
  linhasDedicadas,
  atendimentoParaEditar,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (atendimento: Atendimento, editando: boolean) => void
  giraId: string
  reservaParaAtender: Reserva | null
  reservasElegiveis: Reserva[]
  escalados: MembroEscalado[]
  todasEntidades: Entidade[]
  membroEntidades: MembroEntidade[]
  todosMembros: Membro[]
  linhasDedicadas: string[]
  atendimentoParaEditar?: Atendimento | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState("")
  const [meuMembroId, setMeuMembroId] = useState<string | null>(null)
  const [modalEditarConsulente, setModalEditarConsulente] = useState(false)
  const [consulenteOverride, setConsulenteOverride] = useState<{
    consentimento_nivel: string
  } | null>(null)

  const editando = !!atendimentoParaEditar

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

  // 🆕 Preenche o form quando abre (edição ou novo)
  useEffect(() => {
    if (!aberto) return

    if (atendimentoParaEditar) {
      // MODO EDIÇÃO
      setValue("reserva_id", "")
      setValue("medium_id", atendimentoParaEditar.medium?.id ?? "")
      setValue("entidade_id", atendimentoParaEditar.entidade?.id ?? "")
      setValue("cambone_id", atendimentoParaEditar.cambone?.id ?? "")
      setValue("texto", atendimentoParaEditar.texto_atual ?? "")
      setValue("orientacoes", atendimentoParaEditar.orientacoes_atual ?? "")
      setTags(atendimentoParaEditar.tags ?? [])
    } else {
      // MODO NOVO
      setValue("reserva_id", reservaParaAtender?.id ?? "")
      setValue("medium_id", "")
      setValue("entidade_id", "")
      setValue("cambone_id", meuMembroId ?? "")
      setValue("texto", "")
      setValue("orientacoes", "")
      setTags([])
    }
    setTagInput("")
    setErro(null)
    setConsulenteOverride(null)
  }, [aberto, atendimentoParaEditar, reservaParaAtender, meuMembroId, setValue])

  const mediunsEscalados = escalados.filter(
    (e) => e.membros?.pode_incorporar && e.funcao === "medium"
  )

  const cambonesEscalados = escalados.filter(
    (e) => e.funcao === "cambone" || e.membros?.pode_cambonear
  )

  const entidadesTotaisDoMedium = mediumId
    ? todasEntidades.filter((ent) =>
        membroEntidades.some(
          (me) => me.membro_id === mediumId && me.entidade_id === ent.id
        )
      )
    : []

  const entidadesDoMedium = entidadesTotaisDoMedium.filter((ent) => {
    if (linhasDedicadas.length === 0) return true
    return ent.linha ? linhasDedicadas.includes(ent.linha) : false
  })

  const mediumTemEntidadesMasNaoDaLinha =
    !!mediumId &&
    entidadesTotaisDoMedium.length > 0 &&
    entidadesDoMedium.length === 0 &&
    linhasDedicadas.length > 0

  // AUTO-SELEÇÃO silenciosa da primeira entidade (só em modo NOVO)
  useEffect(() => {
    if (editando) return
    if (!mediumId) return
    if (entidadeId && entidadesDoMedium.some((e) => e.id === entidadeId)) {
      return
    }
    if (entidadesDoMedium.length > 0) {
      setValue("entidade_id", entidadesDoMedium[0].id)
    }
  }, [mediumId, entidadesDoMedium, entidadeId, setValue, editando])

  function handleMediumChange(novoMediumId: string) {
    setValue("medium_id", novoMediumId)
    if (!editando) setValue("entidade_id", "")
  }

  const reservaAtual = reservasElegiveis.find((r) => r.id === reservaId)

  const consulenteAtual = atendimentoParaEditar
    ? null // em modo edição, não mostra dados do consulente da reserva
    : reservaAtual?.consulentes ?? reservaParaAtender?.consulentes ?? null

  const nivelLgpdEfetivo =
    consulenteOverride?.consentimento_nivel ??
    consulenteAtual?.consentimento_nivel ??
    "completo" // em modo edição, libera sempre (já foi registrado antes)

  const podeSalvar = !consulenteAtual || nivelLgpdEfetivo === "completo"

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
    if (!podeSalvar) {
      setErro(
        "Este consulente não autorizou o armazenamento de atendimentos. Edite o consentimento LGPD antes de salvar."
      )
      return
    }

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

    const agora = new Date().toISOString()

    // ================= EDIÇÃO =================
    if (editando && atendimentoParaEditar) {
      const { error: erroUpdate } = await supabase
        .from("atendimentos")
        .update({
          medium_id: data.medium_id,
          entidade_id: data.entidade_id,
          cambone_id: data.cambone_id,
          texto_atual: data.texto,
          orientacoes_atual: data.orientacoes || null,
          tags: tags,
          updated_at: agora,
        })
        .eq("id", atendimentoParaEditar.id)

      if (erroUpdate) {
        setErro(erroUpdate.message)
        setSalvando(false)
        return
      }

      const mediumObj = mediunsEscalados.find(
        (m) => m.membros?.id === data.medium_id
      )?.membros
      const camboneObj = cambonesEscalados.find(
        (c) => c.membros?.id === data.cambone_id
      )?.membros
      const entidadeObj = todasEntidades.find((e) => e.id === data.entidade_id)

      const atendimentoAtualizado: Atendimento = {
        ...atendimentoParaEditar,
        medium: mediumObj
          ? { id: mediumObj.id, nome: mediumObj.nome }
          : null,
        entidade: entidadeObj
          ? {
              id: entidadeObj.id,
              nome: entidadeObj.nome,
              linha: entidadeObj.linha,
            }
          : null,
        cambone: camboneObj
          ? { id: camboneObj.id, nome: camboneObj.nome }
          : null,
        texto_atual: data.texto,
        orientacoes_atual: data.orientacoes || null,
        tags: tags.length > 0 ? tags : null,
      }

      setSalvando(false)
      onSalvo(atendimentoAtualizado, true)
      return
    }

    // ================= CRIAÇÃO =================
    const reserva = reservasElegiveis.find((r) => r.id === data.reserva_id)
    if (!reserva?.consulentes) {
      setErro("Reserva inválida")
      setSalvando(false)
      return
    }

    const { data: inserido, error: erroAtendimento } = await supabase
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
        concluido_em: agora,
      })
      .select("id")
      .single()

    if (erroAtendimento || !inserido) {
      setErro(erroAtendimento?.message ?? "Erro ao salvar")
      setSalvando(false)
      return
    }

    const { error: erroReserva } = await supabase
      .from("reservas")
      .update({ status: "atendeu" })
      .eq("id", data.reserva_id)

    if (erroReserva) {
      setErro(
        "Atendimento salvo, mas falha ao atualizar reserva: " +
          erroReserva.message
      )
      setSalvando(false)
      return
    }

    const mediumObj = mediunsEscalados.find(
      (m) => m.membros?.id === data.medium_id
    )?.membros
    const camboneObj = cambonesEscalados.find(
      (c) => c.membros?.id === data.cambone_id
    )?.membros
    const entidadeObj = todasEntidades.find((e) => e.id === data.entidade_id)

    const novoAtendimento: Atendimento = {
      id: inserido.id,
      data_hora: agora,
      texto_atual: data.texto,
      orientacoes_atual: data.orientacoes || null,
      tags: tags.length > 0 ? tags : null,
      concluido: true,
      concluido_em: agora,
      consulente: {
        id: reserva.consulentes.id,
        nome: reserva.consulentes.nome,
      },
      medium: mediumObj
        ? { id: mediumObj.id, nome: mediumObj.nome }
        : null,
      entidade: entidadeObj
        ? {
            id: entidadeObj.id,
            nome: entidadeObj.nome,
            linha: entidadeObj.linha,
          }
        : null,
      cambone: camboneObj
        ? { id: camboneObj.id, nome: camboneObj.nome }
        : null,
    }

    setSalvando(false)
    onSalvo(novoAtendimento, false)
  }

  function handleFechar() {
    reset()
    setTags([])
    setErro(null)
    setConsulenteOverride(null)
    onFechar()
  }

  return (
    <>
      <Dialog open={aberto} onOpenChange={handleFechar}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {editando ? "Editar atendimento" : "Registrar atendimento"}
            </DialogTitle>
            <DialogDescription>
              {editando
                ? "Corrija as informações e salve"
                : "Anote o que a entidade falou e as recomendações"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
            {/* CONSULENTE */}
            <div>
              <Label className="text-sm font-medium">Consulente</Label>

              {editando && atendimentoParaEditar ? (
                <div className="border rounded-lg p-3 bg-muted/30 mt-1.5">
                  <p className="font-medium">
                    {atendimentoParaEditar.consulente?.nome ?? "—"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Consulente não pode ser alterado na edição
                  </p>
                </div>
              ) : reservaParaAtender ? (
                <div className="border rounded-lg p-3 bg-muted/30 space-y-2 mt-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium">
                        {reservaParaAtender.consulentes?.nome}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Reserva nº{" "}
                        {reservaParaAtender.numero?.toString().padStart(3, "0")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {reservaParaAtender.consulentes?.prioridade && (
                        <Badge className="bg-amber-500 text-white gap-1">
                          <Star className="h-3 w-3 fill-white" />
                          Prioritário
                        </Badge>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setModalEditarConsulente(true)}
                        className="h-9"
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Editar
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2 mt-1.5">
                  <Select
                    value={reservaId ?? ""}
                    onValueChange={(v) => setValue("reserva_id", v)}
                  >
                    <SelectTrigger className="flex-1 h-11 text-base">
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
                </div>
              )}

              {consulenteAtual && nivelLgpdEfetivo !== "completo" && (
                <div className="mt-2 flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3">
                  <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs text-amber-800 dark:text-amber-200">
                      Este consulente <strong>não autorizou</strong> o
                      armazenamento de atendimentos (LGPD: {nivelLgpdEfetivo}).
                      Peça autorização e clique em <strong>Editar</strong> para
                      liberar.
                    </p>
                  </div>
                </div>
              )}

              {consulenteAtual && nivelLgpdEfetivo === "completo" && (
                <div className="mt-2 flex items-center gap-2 text-xs text-green-700">
                  <CheckCircle2 className="h-3 w-3" />
                  LGPD completo — pode registrar atendimento
                </div>
              )}
            </div>

            {/* MÉDIUM / ENTIDADE / CAMBONE */}
            <div className="border-t pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">
                  Médium <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={mediumId ?? ""}
                  onValueChange={handleMediumChange}
                >
                  <SelectTrigger className="h-11 text-base">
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

              <div>
                <Label className="text-sm font-medium">
                  Entidade <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={entidadeId ?? ""}
                  onValueChange={(v) => setValue("entidade_id", v)}
                  disabled={!mediumId}
                >
                  <SelectTrigger className="h-11 text-base">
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
                        {!mediumId
                          ? "Escolha o médium primeiro"
                          : mediumTemEntidadesMasNaoDaLinha
                          ? `Este médium não tem entidades da(s) linha(s): ${linhasDedicadas.join(
                              ", "
                            )}`
                          : "Este médium não tem entidades vinculadas"}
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
                {mediumTemEntidadesMasNaoDaLinha && (
                  <p className="text-xs text-amber-600 mt-1">
                    ⚠️ Verifique o vínculo em <strong>Membros</strong>.
                  </p>
                )}
                {errors.entidade_id && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.entidade_id.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <Label className="text-sm font-medium">
                  Cambone <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={camboneId ?? ""}
                  onValueChange={(v) => setValue("cambone_id", v)}
                >
                  <SelectTrigger className="h-11 text-base">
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

            {/* TEXTO / ORIENTAÇÕES */}
            <div className="border-t pt-5 space-y-4">
              <div>
                <Label htmlFor="texto" className="text-sm font-medium">
                  O que a entidade falou <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="texto"
                  {...register("texto")}
                  rows={5}
                  placeholder="Digite ou use o microfone 🎤 do teclado do celular..."
                  className="text-base resize-none"
                />
                {errors.texto && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.texto.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="orientacoes" className="text-sm font-medium">
                  Recomendações (o que fazer)
                </Label>
                <Textarea
                  id="orientacoes"
                  {...register("orientacoes")}
                  rows={3}
                  placeholder="Ex: comprar vela branca, rezar 3 Pai Nossos..."
                  className="text-base resize-none"
                />
              </div>
            </div>

            {/* TAGS */}
            <div className="border-t pt-5">
              <Label className="text-sm font-medium">Tags</Label>
              <div className="flex gap-2 mt-1.5">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Digite e aperte Enter"
                  className="h-11 text-base"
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
                  className="h-11 shrink-0"
                >
                  Adicionar
                </Button>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {tags.map((t) => (
                    <Badge key={t} variant="secondary" className="gap-1 py-1 px-2">
                      {t}
                      <button
                        type="button"
                        onClick={() => removerTag(t)}
                        className="hover:bg-black/10 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 mt-3">
                {TAGS_SUGERIDAS.filter((t) => !tags.includes(t))
                  .slice(0, 5)
                  .map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => adicionarTag(t)}
                      className="text-xs px-2.5 py-1.5 rounded-full border border-dashed hover:bg-accent transition-colors"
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
                disabled={salvando || !podeSalvar}
                title={
                  !podeSalvar
                    ? "Consulente sem consentimento LGPD completo"
                    : ""
                }
                className="w-full sm:w-auto h-11"
              >
                {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editando ? "Salvar alterações" : "Salvar e concluir"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ModalEditarConsulente
        aberto={modalEditarConsulente}
        onFechar={() => setModalEditarConsulente(false)}
        consulente={consulenteAtual}
        onSalvo={(novoNivel) => {
          setConsulenteOverride({ consentimento_nivel: novoNivel })
          setModalEditarConsulente(false)
        }}
      />
    </>
  )
}

function ModalEditarConsulente({
  aberto,
  onFechar,
  consulente,
  onSalvo,
}: {
  aberto: boolean
  onFechar: () => void
  consulente: {
    id: string
    nome: string
    telefone: string | null
    prioridade: boolean
    motivo_prioridade: string | null
    consentimento_nivel: string | null
  } | null
  onSalvo: (novoNivel: string) => void
}) {
  const [salvando, setSalvando] = useState(false)
  const [nivel, setNivel] = useState<string>("completo")
  const [telefone, setTelefone] = useState("")
  const [prioridade, setPrioridade] = useState(false)
  const [motivo, setMotivo] = useState<string>("idoso")
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (aberto && consulente) {
      setNivel(consulente.consentimento_nivel ?? "completo")
      setTelefone(consulente.telefone ?? "")
      setPrioridade(consulente.prioridade)
      setMotivo(consulente.motivo_prioridade ?? "idoso")
      setErro(null)
    }
  }, [aberto, consulente])

  function formatarTelefone(valor: string) {
    const n = valor.replace(/\D/g, "").slice(0, 11)
    if (n.length <= 2) return n
    if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
    if (n.length <= 10)
      return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
  }

  async function handleSalvar() {
    if (!consulente) return
    setSalvando(true)
    setErro(null)

    const supabase = createClient()
    const { error } = await supabase
      .from("consulentes")
      .update({
        consentimento_nivel: nivel,
        consentimento_lgpd: nivel !== "negado",
        consentimento_em:
          nivel !== "negado" ? new Date().toISOString() : null,
        telefone: telefone || null,
        prioridade,
        motivo_prioridade: prioridade ? motivo : null,
      })
      .eq("id", consulente.id)

    setSalvando(false)

    if (error) {
      setErro(error.message)
      return
    }

    onSalvo(nivel)
  }

  return (
    <Dialog open={aberto} onOpenChange={onFechar}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-md max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">Editar consulente</DialogTitle>
          <DialogDescription>
            Ajustes rápidos pra liberar o atendimento
          </DialogDescription>
        </DialogHeader>

        {consulente && (
          <div className="space-y-4">
            <div className="border rounded-lg p-3 bg-muted/30">
              <p className="font-medium">{consulente.nome}</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="telefone" className="text-sm font-medium">
                Telefone
              </Label>
              <Input
                id="telefone"
                value={telefone}
                onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                placeholder="(11) 99999-9999"
                className="h-11 text-base"
              />
            </div>

            <div>
              <Label className="text-sm font-medium">Consentimento LGPD</Label>
              <div className="space-y-2 mt-2">
                {NIVEIS_LGPD.map((n) => (
                  <label
                    key={n.valor}
                    className={cn(
                      "flex items-start gap-3 cursor-pointer rounded-lg border p-3.5 transition-colors",
                      nivel === n.valor
                        ? n.valor === "completo"
                          ? "border-green-500 bg-green-50 dark:bg-green-950"
                          : n.valor === "parcial"
                          ? "border-amber-500 bg-amber-50 dark:bg-amber-950"
                          : "border-red-500 bg-red-50 dark:bg-red-950"
                        : "border-border hover:bg-accent/50"
                    )}
                  >
                    <input
                      type="radio"
                      name="nivel_lgpd"
                      checked={nivel === n.valor}
                      onChange={() => setNivel(n.valor)}
                      className="mt-1 h-4 w-4 shrink-0"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{n.label}</p>
                      <p className="text-xs text-muted-foreground">{n.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="prioridade_rapida"
                  className="text-sm font-medium cursor-pointer"
                >
                  Prioridade
                </Label>
                <input
                  id="prioridade_rapida"
                  type="checkbox"
                  checked={prioridade}
                  onChange={(e) => setPrioridade(e.target.checked)}
                  className="h-5 w-5"
                />
              </div>
              {prioridade && (
                <div className="mt-3">
                  <Select value={motivo} onValueChange={setMotivo}>
                    <SelectTrigger className="h-11 text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="idoso">Idoso (60+)</SelectItem>
                      <SelectItem value="gestante">Gestante</SelectItem>
                      <SelectItem value="pcd">PCD</SelectItem>
                      <SelectItem value="outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {erro && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
                {erro}
              </div>
            )}
          </div>
        )}

        <DialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-2">
          <Button
            variant="outline"
            onClick={onFechar}
            disabled={salvando}
            className="w-full sm:w-auto h-11"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSalvar}
            disabled={salvando}
            className="w-full sm:w-auto h-11"
          >
            {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}