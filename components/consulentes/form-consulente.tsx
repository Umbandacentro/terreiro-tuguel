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
  numero: z.string().optional(),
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

  // Detecta automaticamente 60+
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

  // Carrega dados quando editando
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
      window.scrollTo({ top: 0, behavior: "smooth" })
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
      numero: data.numero || null,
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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editando ? "Editar consulente" : "Novo consulente"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados do consulente"
              : "Cadastre uma pessoa que consulta no terreiro"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input id="nome" {...register("nome")} />
              {errors.nome && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.nome.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="email">E-mail *</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input id="telefone" {...register("telefone")} />
            </div>

            <div>
              <Label>Sexo *</Label>
              <Select
                value={sexo ?? ""}
                onValueChange={(v) => setValue("sexo", v as "M" | "F")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="M">Masculino</SelectItem>
                  <SelectItem value="F">Feminino</SelectItem>
                </SelectContent>
              </Select>
              {errors.sexo && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.sexo.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="data_nascimento">Data de nascimento</Label>
              <Input
                id="data_nascimento"
                type="date"
                {...register("data_nascimento")}
              />
              {idadeCalculada !== null && (
                <p className="text-xs text-muted-foreground mt-1">
                  {idadeCalculada} anos
                  {idadeCalculada >= 60 && (
                    <span className="text-amber-600 ml-2 font-medium">
                      ⭐ Prioridade aplicada automaticamente
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-sm font-medium mb-3">Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="cep">CEP</Label>
                <div className="flex gap-2">
                  <Input
                    id="cep"
                    value={cep ?? ""}
                    onChange={(e) => handleCepChange(e.target.value)}
                    placeholder="00000-000"
                    maxLength={9}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleBuscarCep()}
                    disabled={buscandoCep || !cep}
                  >
                    {buscandoCep ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Busca automática ao completar 8 dígitos
                </p>
              </div>

              <div className="md:col-span-4">
                <Label htmlFor="logradouro">Logradouro</Label>
                <Input id="logradouro" {...register("logradouro")} />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="numero">Número</Label>
                <Input id="numero" {...register("numero")} />
              </div>

              <div className="md:col-span-4">
                <Label htmlFor="complemento">Complemento</Label>
                <Input id="complemento" {...register("complemento")} />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="bairro">Bairro</Label>
                <Input id="bairro" {...register("bairro")} />
              </div>

              <div className="md:col-span-3">
                <Label htmlFor="cidade">Cidade</Label>
                <Input id="cidade" {...register("cidade")} />
              </div>

              <div className="md:col-span-1">
                <Label htmlFor="estado">UF</Label>
                <Input id="estado" maxLength={2} {...register("estado")} />
              </div>
            </div>
          </div>

          <div className="border-t pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="prioridade"
                  className={prioridade ? "text-amber-600 font-medium" : ""}
                >
                  Prioridade
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      <p className="text-xs">
                        Prioridade na fila de atendimento. Marque para idosos
                        (60+), gestantes, pessoas com deficiência ou outras
                        situações que exigem atendimento preferencial.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                {prioridade && (
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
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
              <div>
                <Label htmlFor="motivo_prioridade">
                  Motivo da prioridade *
                </Label>
                <Select
                  value={motivoPrioridade ?? ""}
                  onValueChange={(v) => setValue("motivo_prioridade", v)}
                >
                  <SelectTrigger>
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
              </div>
            )}
          </div>

          <div className="border-t pt-4 space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium">Consentimento LGPD *</h3>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="text-xs">
                      A LGPD exige consentimento explícito do consulente.
                      Escolha o nível conforme a autorização dada pela pessoa.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <div className="space-y-2">
              {NIVEIS_LGPD.map((n) => (
                <label
                  key={n.valor}
                  className={`flex items-start gap-3 cursor-pointer rounded-lg border p-3 transition-colors ${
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
                    className="mt-0.5"
                  />
                  <div className="flex-1">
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

          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="ativo">Ativo</Label>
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

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleFechar}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando}>
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editando ? "Salvar alterações" : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}