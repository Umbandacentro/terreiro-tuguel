"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { buscarCEP, formatarCEP } from "@/lib/cep"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Loader2, Search, HelpCircle, Star, AlertTriangle } from "lucide-react"
import type { Consulente } from "./lista-consulentes"

const MOTIVOS_PRIORIDADE = [
  { valor: "idoso", label: "Idoso (60+)" },
  { valor: "gestante", label: "Gestante" },
  { valor: "pcd", label: "Pessoa com Deficiência (PCD)" },
  { valor: "outro", label: "Outro" },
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
  nome: z.string().min(2, "Nome muito curto"),
  email: z.string().email("E-mail inválido"),
  sexo: z.enum(["M", "F"], { message: "Selecione o sexo" }),
  telefone: z.string().optional(),
  data_nascimento: z.string().optional(),
  cep: z.string().optional(),
  logradouro: z.string().optional(),
  numero: z
    .string()
    .trim()
    .min(1, "Informe o número (ou 's/n' se não tiver)"),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  prioridade: z.boolean(),
  motivo_prioridade: z.string().optional(),
  consentimento_nivel: z.enum(["completo", "parcial", "negado"]),
  ativo: z.boolean(),
})

type FormData = z.infer<typeof schema>

function calcularIdade(dataNascimento: string): number {
  const nascimento = new Date(dataNascimento)
  const hoje = new Date()
  let idade = hoje.getFullYear() - nascimento.getFullYear()
  const mes = hoje.getMonth() - nascimento.getMonth()
  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--
  }
  return idade
}

// Wrapper uniforme para cada campo (label + input + erro)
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
      {dica && !erro && (
        <p className="text-xs text-muted-foreground">{dica}</p>
      )}
      {erro && <p className="text-xs text-red-500">{erro}</p>}
    </div>
  )
}

export function FormConsulente({
  aberto,
  onFechar,
  onSalvo,
  consulenteParaEditar,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (c: Consulente, editando: boolean) => void
  consulenteParaEditar?: Consulente | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [buscandoCep, setBuscandoCep] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [idadeCalculada, setIdadeCalculada] = useState<number | null>(null)

  const editando = !!consulenteParaEditar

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
      nome: "",
      email: "",
      sexo: undefined,
      telefone: "",
      data_nascimento: "",
      cep: "",
      logradouro: "",
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      estado: "",
      prioridade: false,
      motivo_prioridade: "",
      consentimento_nivel: "completo",
      ativo: true,
    },
  })

  const cep = watch("cep")
  const dataNascimento = watch("data_nascimento")
  const prioridade = watch("prioridade")
  const motivoPrioridade = watch("motivo_prioridade")
  const consentimentoNivel = watch("consentimento_nivel")
  const ativo = watch("ativo")
  const sexo = watch("sexo")

  useEffect(() => {
    if (dataNascimento) {
      const idade = calcularIdade(dataNascimento)
      setIdadeCalculada(idade)
      if (idade >= 60 && !editando) {
        setValue("prioridade", true)
        setValue("motivo_prioridade", "idoso")
      }
    } else {
      setIdadeCalculada(null)
    }
  }, [dataNascimento, setValue, editando])

  useEffect(() => {
    if (aberto && consulenteParaEditar) {
      reset({
        nome: consulenteParaEditar.nome,
        email: consulenteParaEditar.email ?? "",
        sexo: (consulenteParaEditar.sexo as "M" | "F") ?? undefined,
        telefone: consulenteParaEditar.telefone ?? "",
        data_nascimento: consulenteParaEditar.data_nascimento ?? "",
        cep: consulenteParaEditar.cep ?? "",
        logradouro: consulenteParaEditar.logradouro ?? "",
        numero: consulenteParaEditar.numero ?? "",
        complemento: consulenteParaEditar.complemento ?? "",
        bairro: consulenteParaEditar.bairro ?? "",
        cidade: consulenteParaEditar.cidade ?? "",
        estado: consulenteParaEditar.estado ?? "",
        prioridade: consulenteParaEditar.prioridade,
        motivo_prioridade: consulenteParaEditar.motivo_prioridade ?? "",
        consentimento_nivel:
          (consulenteParaEditar.consentimento_nivel as
            | "completo"
            | "parcial"
            | "negado") ?? "completo",
        ativo: consulenteParaEditar.ativo,
      })
      if (consulenteParaEditar.data_nascimento) {
        setIdadeCalculada(calcularIdade(consulenteParaEditar.data_nascimento))
      }
    } else if (aberto && !consulenteParaEditar) {
      reset({
        nome: "",
        email: "",
        sexo: undefined,
        telefone: "",
        data_nascimento: "",
        cep: "",
        logradouro: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "",
        prioridade: false,
        motivo_prioridade: "",
        consentimento_nivel: "completo",
        ativo: true,
      })
      setIdadeCalculada(null)
    }
  }, [aberto, consulenteParaEditar, reset])

  async function handleBuscarCep(cepValor?: string) {
    const cepBuscar = cepValor ?? cep
    if (!cepBuscar) return
    const cepLimpo = cepBuscar.replace(/\D/g, "")
    if (cepLimpo.length !== 8) return

    setBuscandoCep(true)
    const endereco = await buscarCEP(cepLimpo)
    setBuscandoCep(false)

    if (!endereco) {
      setErro("CEP não encontrado")
      return
    }

    setValue("logradouro", endereco.logradouro)
    setValue("bairro", endereco.bairro)
    setValue("cidade", endereco.cidade)
    setValue("estado", endereco.estado)
    setErro(null)
  }

  function handleCepChange(valor: string) {
    const formatado = formatarCEP(valor)
    setValue("cep", formatado)
    if (formatado.replace(/\D/g, "").length === 8) {
      handleBuscarCep(formatado)
    }
  }

  async function onSubmit(data: FormData) {
    if (data.prioridade && !data.motivo_prioridade) {
      setErro("Selecione o motivo da prioridade")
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

    const consentimentoLgpd = data.consentimento_nivel !== "negado"

    const payload = {
      nome: data.nome,
      email: data.email,
      sexo: data.sexo,
      telefone: data.telefone || null,
      data_nascimento: data.data_nascimento || null,
      cep: data.cep || null,
      logradouro: data.logradouro || null,
      numero: data.numero.trim(),
      complemento: data.complemento || null,
      bairro: data.bairro || null,
      cidade: data.cidade || null,
      estado: data.estado || null,
      prioridade: data.prioridade,
      motivo_prioridade: data.prioridade
        ? data.motivo_prioridade || null
        : null,
      consentimento_lgpd: consentimentoLgpd,
      consentimento_nivel: data.consentimento_nivel,
      ativo: data.ativo,
    }

    let consulenteSalvo: Consulente

    if (editando && consulenteParaEditar) {
      const { data: atualizado, error } = await supabase
        .from("consulentes")
        .update(payload)
        .eq("id", consulenteParaEditar.id)
        .select()
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      consulenteSalvo = atualizado as Consulente
    } else {
      const { data: novo, error } = await supabase
        .from("consulentes")
        .insert({
          ...payload,
          consentimento_em: consentimentoLgpd
            ? new Date().toISOString()
            : null,
          terreiro_id: meuMembro.terreiro_id,
        })
        .select()
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      consulenteSalvo = novo as Consulente
    }

    setSalvando(false)
    reset()
    setIdadeCalculada(null)
    onSalvo(consulenteSalvo, editando)
  }

  function handleFechar() {
    reset()
    setErro(null)
    setIdadeCalculada(null)
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {editando ? "Editar consulente" : "Novo consulente"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados do consulente"
              : "Cadastre uma pessoa que consulta no terreiro"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
          {/* DADOS PESSOAIS */}
          <div className="space-y-4">
            <Campo label="Nome completo" htmlFor="nome" erro={errors.nome?.message} obrigatorio>
              <Input
                id="nome"
                {...register("nome")}
                className="h-11 text-base"
                placeholder="Ex: Maria da Silva"
              />
            </Campo>

            <Campo label="E-mail" htmlFor="email" erro={errors.email?.message} obrigatorio>
              <Input
                id="email"
                type="email"
                {...register("email")}
                className="h-11 text-base"
                placeholder="exemplo@email.com"
                autoComplete="email"
              />
            </Campo>

            <Campo label="Telefone" htmlFor="telefone" dica="Com DDD. Ex: (11) 99999-9999">
              <Input
                id="telefone"
                {...register("telefone")}
                className="h-11 text-base"
                placeholder="(11) 99999-9999"
                autoComplete="tel"
              />
            </Campo>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Campo label="Sexo" erro={errors.sexo?.message} obrigatorio>
                <Select
                  value={sexo ?? ""}
                  onValueChange={(v) => setValue("sexo", v as "M" | "F")}
                >
                  <SelectTrigger className="h-11 text-base">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">Masculino</SelectItem>
                    <SelectItem value="F">Feminino</SelectItem>
                  </SelectContent>
                </Select>
              </Campo>

              <Campo
                label="Data de nascimento"
                htmlFor="data_nascimento"
                dica={
                  idadeCalculada !== null
                    ? `${idadeCalculada} anos${
                        idadeCalculada >= 60
                          ? " ⭐ prioridade aplicada"
                          : ""
                      }`
                    : undefined
                }
              >
                <Input
                  id="data_nascimento"
                  type="date"
                  {...register("data_nascimento")}
                  className="h-11 text-base"
                />
              </Campo>
            </div>
          </div>

          {/* ENDEREÇO */}
          <div className="border-t pt-5 space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Endereço
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Campo label="CEP" htmlFor="cep" dica="Preenche o resto automaticamente">
                  <div className="flex gap-2">
                    <Input
                      id="cep"
                      value={cep ?? ""}
                      onChange={(e) => handleCepChange(e.target.value)}
                      placeholder="00000-000"
                      maxLength={9}
                      className="h-11 text-base"
                      inputMode="numeric"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleBuscarCep()}
                      disabled={buscandoCep || !cep}
                      className="h-11 w-11 shrink-0"
                    >
                      {buscandoCep ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </Campo>
              </div>

              <Campo
                label="Número"
                htmlFor="numero"
                dica="Se não tiver, escreva 's/n'"
                erro={errors.numero?.message}
                obrigatorio
              >
                <Input
                  id="numero"
                  {...register("numero")}
                  className="h-11 text-base"
                  placeholder="Ex: 123 ou s/n"
                />
              </Campo>
            </div>

            <Campo label="Logradouro (rua/avenida)" htmlFor="logradouro">
              <Input
                id="logradouro"
                {...register("logradouro")}
                className="h-11 text-base"
              />
            </Campo>

            <Campo label="Complemento" htmlFor="complemento">
              <Input
                id="complemento"
                {...register("complemento")}
                className="h-11 text-base"
                placeholder="Apto, bloco, casa..."
              />
            </Campo>

            <Campo label="Bairro" htmlFor="bairro">
              <Input
                id="bairro"
                {...register("bairro")}
                className="h-11 text-base"
              />
            </Campo>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-3">
                <Campo label="Cidade" htmlFor="cidade">
                  <Input
                    id="cidade"
                    {...register("cidade")}
                    className="h-11 text-base"
                  />
                </Campo>
              </div>
              <Campo label="UF" htmlFor="estado">
                <Input
                  id="estado"
                  maxLength={2}
                  {...register("estado")}
                  className="h-11 text-base uppercase"
                  placeholder="SP"
                />
              </Campo>
            </div>
          </div>

          {/* PRIORIDADE */}
          <div className="border-t pt-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Label
                  htmlFor="prioridade"
                  className={`text-sm font-medium cursor-pointer ${
                    prioridade ? "text-amber-600" : ""
                  }`}
                >
                  Prioridade
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" className="shrink-0">
                        <HelpCircle className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="text-xs">
                        Prioridade na fila de atendimento. Para idosos (60+),
                        gestantes, PCD ou outras situações.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                {prioridade && (
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
                )}
              </div>
              <Switch
                id="prioridade"
                checked={prioridade}
                onCheckedChange={(v) => {
                  setValue("prioridade", v)
                  if (!v) setValue("motivo_prioridade", "")
                }}
              />
            </div>

            {prioridade && (
              <Campo label="Motivo da prioridade" obrigatorio>
                <Select
                  value={motivoPrioridade ?? ""}
                  onValueChange={(v) => setValue("motivo_prioridade", v)}
                >
                  <SelectTrigger className="h-11 text-base">
                    <SelectValue placeholder="Selecione o motivo" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOTIVOS_PRIORIDADE.map((m) => (
                      <SelectItem key={m.valor} value={m.valor}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Campo>
            )}
          </div>

          {/* LGPD */}
          <div className="border-t pt-5 space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold">Consentimento LGPD</h3>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button type="button">
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="text-xs">
                      A LGPD exige consentimento explícito. Escolha conforme a
                      autorização dada pela pessoa.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <div className="space-y-2">
              {NIVEIS_LGPD.map((n) => (
                <label
                  key={n.valor}
                  className={`flex items-start gap-3 cursor-pointer rounded-lg border p-3.5 transition-colors ${
                    consentimentoNivel === n.valor
                      ? n.valor === "completo"
                        ? "border-green-500 bg-green-50 dark:bg-green-950"
                        : n.valor === "parcial"
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-950"
                        : "border-red-500 bg-red-50 dark:bg-red-950"
                      : "border-border hover:bg-accent/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="consentimento_nivel"
                    value={n.valor}
                    checked={consentimentoNivel === n.valor}
                    onChange={() =>
                      setValue(
                        "consentimento_nivel",
                        n.valor as "completo" | "parcial" | "negado"
                      )
                    }
                    className="mt-1 h-4 w-4 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{n.label}</p>
                    <p className="text-xs text-muted-foreground">{n.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {consentimentoNivel !== "completo" && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-800 dark:text-amber-200">
                  Este consulente{" "}
                  <strong>não poderá ter atendimentos registrados</strong>{" "}
                  enquanto o consentimento for{" "}
                  {consentimentoNivel === "parcial" ? "parcial" : "negado"}.
                </p>
              </div>
            )}
          </div>

          {/* ATIVO */}
          <div className="border-t pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label
                  htmlFor="ativo"
                  className="text-sm font-medium cursor-pointer"
                >
                  Consulente ativo
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Desmarque para ocultar da lista (sem deletar)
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
              disabled={salvando}
              className="w-full sm:w-auto h-11"
            >
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editando ? "Salvar alterações" : "Cadastrar consulente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}