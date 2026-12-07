"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { buscarCEP, formatarCEP } from "@/lib/cep"
import { redefinirSenhaMembro } from "@/lib/actions/membros"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip"
import { Loader2, Search, HelpCircle, KeyRound, Eye, EyeOff, X } from "lucide-react"
import { toast } from "sonner"
import type { Membro } from "./lista-membros"

// ============================================================
// SCHEMA
// - numero é opcional por padrão; só é exigido se o usuário
//   começar a preencher algum campo de endereço (superRefine).
// - senha também validada no superRefine (quando informada).
// ============================================================
const schema = z
  .object({
    nome: z.string().min(2, "Nome muito curto"),
    email: z.string().email("E-mail inválido"),
    sexo: z.enum(["M", "F"], { message: "Selecione o sexo" }),
    telefone: z.string().optional(),
    cep: z.string().optional(),
    logradouro: z.string().optional(),
    numero: z.string().optional(),
    complemento: z.string().optional(),
    bairro: z.string().optional(),
    cidade: z.string().optional(),
    estado: z.string().optional(),
    pode_incorporar: z.boolean(),
    pode_cambonear: z.boolean(),
    is_admin: z.boolean(),
    ativo: z.boolean(),
    tambem_consulente: z.boolean(),
    senha: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Regra de senha (só quando informada)
    if (data.senha) {
      const ok =
        data.senha.length >= 6 &&
        /[a-zA-Z]/.test(data.senha) &&
        /[0-9]/.test(data.senha)
      if (!ok) {
        ctx.addIssue({
          path: ["senha"],
          code: z.ZodIssueCode.custom,
          message: "A senha precisa ter 6+ caracteres, 1 letra e 1 número",
        })
      }
    }

    // Regra de endereço: só exige número se já começou a preencher endereço
    const comecouEndereco = !!(
      data.cep?.trim() ||
      data.logradouro?.trim() ||
      data.bairro?.trim() ||
      data.cidade?.trim() ||
      data.estado?.trim()
    )
    if (comecouEndereco && !data.numero?.trim()) {
      ctx.addIssue({
        path: ["numero"],
        code: z.ZodIssueCode.custom,
        message: "Informe o número (ou 's/n' se não tiver)",
      })
    }
  })

type FormData = z.infer<typeof schema>

type Entidade = { id: string; nome: string; linha: string | null }

function Campo({ label, htmlFor, erro, dica, children, obrigatorio }: {
  label: string; htmlFor?: string; erro?: string; dica?: string; children: React.ReactNode; obrigatorio?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}{obrigatorio && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {dica && !erro && <p className="text-xs text-muted-foreground">{dica}</p>}
      {erro && <p className="text-xs text-red-500">{erro}</p>}
    </div>
  )
}

// ============================================================
// Helpers de máscara
// ============================================================
function formatarTelefone(valor: string): string {
  const n = valor.replace(/\D/g, "").slice(0, 11)
  if (n.length <= 2) return n
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
}

function somenteDigitos(valor?: string | null): string | null {
  if (!valor) return null
  const d = valor.replace(/\D/g, "")
  return d ? d : null
}

export function FormMembro({ aberto, onFechar, onSalvo, membroParaEditar }: {
  aberto: boolean; onFechar: () => void; onSalvo: (membro: Membro, editando: boolean) => void; membroParaEditar?: Membro | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [buscandoCep, setBuscandoCep] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [entidades, setEntidades] = useState<Entidade[]>([])
  const [entidadesSelecionadas, setEntidadesSelecionadas] = useState<string[]>([])
  const [carregandoEntidades, setCarregandoEntidades] = useState(false)
  const [buscaEntidade, setBuscaEntidade] = useState("")
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false)
  const [novaSenha, setNovaSenha] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [redefinindo, setRedefinindo] = useState(false)

  // Estados de máscara (UI) — o RHF guarda o "cru"
  const [telefone, setTelefone] = useState("")
  const [cepMask, setCepMask] = useState("")

  const editando = !!membroParaEditar

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nome: "", email: "", sexo: undefined, telefone: "", cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", pode_incorporar: false, pode_cambonear: true, is_admin: false, ativo: true, tambem_consulente: true, senha: "",
    },
  })

  const sexo = watch("sexo")
  const podeIncorporar = watch("pode_incorporar")
  const podeCambonear = watch("pode_cambonear")
  const isAdmin = watch("is_admin")
  const ativo = watch("ativo")
  const tambemConsulente = watch("tambem_consulente")

  const entidadesFiltradas = entidades.filter(
    (e) => !entidadesSelecionadas.includes(e.id) && e.nome.toLowerCase().includes(buscaEntidade.toLowerCase()),
  )

  // Carrega entidades + vínculos
  useEffect(() => {
    if (!aberto) return
    async function carregar() {
      setCarregandoEntidades(true)
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setCarregandoEntidades(false); return }
      const { data: meuMembro } = await supabase.from("membros").select("terreiro_id").eq("user_id", user.id).single()
      if (!meuMembro) { setCarregandoEntidades(false); return }
      const { data: entidadesData } = await supabase.from("entidades").select("id, nome, linha").eq("terreiro_id", meuMembro.terreiro_id).eq("ativo", true).order("nome", { ascending: true })
      setEntidades(entidadesData ?? [])
      if (membroParaEditar) {
        const { data: vinculos } = await supabase.from("membro_entidades").select("entidade_id").eq("membro_id", membroParaEditar.id)
        setEntidadesSelecionadas((vinculos ?? []).map((v) => v.entidade_id))
      } else {
        setEntidadesSelecionadas([])
      }
      setCarregandoEntidades(false)
    }
    carregar()
  }, [aberto, membroParaEditar])

  // Popula o form quando abre (edição/criação)
  useEffect(() => {
    if (aberto && membroParaEditar) {
      reset({
        nome: membroParaEditar.nome,
        email: membroParaEditar.email ?? "",
        sexo: (membroParaEditar.sexo as "M" | "F") ?? undefined,
        telefone: membroParaEditar.telefone ?? "",
        cep: membroParaEditar.cep ?? "",
        logradouro: membroParaEditar.logradouro ?? "",
        numero: membroParaEditar.numero ?? "",
        complemento: membroParaEditar.complemento ?? "",
        bairro: membroParaEditar.bairro ?? "",
        cidade: membroParaEditar.cidade ?? "",
        estado: membroParaEditar.estado ?? "",
        pode_incorporar: membroParaEditar.pode_incorporar,
        pode_cambonear: membroParaEditar.pode_cambonear,
        is_admin: membroParaEditar.is_admin,
        ativo: membroParaEditar.ativo,
        tambem_consulente: true,
        senha: "",
      })
      setNovaSenha("")
      setMostrarSenha(false)
      // Máscaras a partir do que está salvo (funciona com valor mascarado ou cru)
      setTelefone(membroParaEditar.telefone ? formatarTelefone(String(membroParaEditar.telefone)) : "")
      setCepMask(membroParaEditar.cep ? formatarCEP(String(membroParaEditar.cep)) : "")
    } else if (aberto && !membroParaEditar) {
      reset({
        nome: "", email: "", sexo: undefined, telefone: "", cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "", pode_incorporar: false, pode_cambonear: true, is_admin: false, ativo: true, tambem_consulente: true, senha: "",
      })
      setNovaSenha("")
      setTelefone("")
      setCepMask("")
      setEntidadesSelecionadas([])
      setBuscaEntidade("")
    }
  }, [aberto, membroParaEditar, reset])

  async function handleBuscarCep(cepValor?: string) {
    const cepBuscar = cepValor ?? cepMask
    if (!cepBuscar) return
    const cepLimpo = cepBuscar.replace(/\D/g, "")
    if (cepLimpo.length !== 8) return
    setBuscandoCep(true)
    const endereco = await buscarCEP(cepLimpo)
    setBuscandoCep(false)
    if (!endereco) { setErro("CEP não encontrado"); return }
    setValue("logradouro", endereco.logradouro)
    setValue("bairro", endereco.bairro)
    setValue("cidade", endereco.cidade)
    setValue("estado", endereco.estado)
    setErro(null)
  }

  function handleCepChange(valor: string) {
    const formatado = formatarCEP(valor)
    setCepMask(formatado)
    setValue("cep", formatado)
    if (formatado.replace(/\D/g, "").length === 8) {
      handleBuscarCep(formatado)
    }
  }

  function handleTelefoneChange(valor: string) {
    const formatado = formatarTelefone(valor)
    setTelefone(formatado)
    setValue("telefone", formatado)
  }

  function toggleEntidade(id: string) {
    setEntidadesSelecionadas((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
  }

  async function sincronizarConsulente(
    supabase: ReturnType<typeof createClient>,
    dados: any,
    terreiroId: string,
    userId: string | null,
  ) {
    const { data: existente } = await supabase
      .from("consulentes")
      .select("id, user_id")
      .eq("terreiro_id", terreiroId)
      .eq("email", dados.email)
      .maybeSingle()

    if (existente) {
      await supabase
        .from("consulentes")
        .update({
          nome: dados.nome,
          sexo: dados.sexo,
          telefone: dados.telefone,
          cep: dados.cep,
          logradouro: dados.logradouro,
          numero: dados.numero,
          complemento: dados.complemento,
          bairro: dados.bairro,
          cidade: dados.cidade,
          estado: dados.estado,
          ativo: dados.ativo,
          is_membro: true,
          ...(existente.user_id === null && userId ? { user_id: userId } : {}),
        })
        .eq("id", existente.id)
    } else {
      await supabase.from("consulentes").insert({
        terreiro_id: terreiroId,
        user_id: userId,
        nome: dados.nome,
        email: dados.email,
        sexo: dados.sexo,
        telefone: dados.telefone,
        cep: dados.cep,
        logradouro: dados.logradouro,
        numero: dados.numero,
        complemento: dados.complemento,
        bairro: dados.bairro,
        cidade: dados.cidade,
        estado: dados.estado,
        ativo: dados.ativo,
        is_membro: true,
        consentimento_lgpd: true,
        consentimento_em: new Date().toISOString(),
      })
    }
  }

  async function onSubmit(data: FormData) {
    setSalvando(true)
    setErro(null)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setErro("Usuário não autenticado"); setSalvando(false); return }
    const { data: meuMembro } = await supabase.from("membros").select("terreiro_id").eq("user_id", user.id).single()
    if (!meuMembro) { setErro("Terreiro não encontrado"); setSalvando(false); return }

    let userIdCriado: string | null = null
    if (!editando) {
      if (!data.senha || data.senha.length < 6) {
        setErro("Você precisa definir uma senha inicial válida.")
        setSalvando(false)
        return
      }
      const resApi = await fetch("/api/admin/criar-usuario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: data.nome, email: data.email, senha: data.senha }),
      })
      const resJson = await resApi.json()
      if (!resJson.ok) {
        setErro("Erro ao criar login: " + resJson.erro)
        setSalvando(false)
        return
      }
      userIdCriado = resJson.user_id
      alert(`Login criado!\n\nE-mail: ${data.email}\nSenha: ${data.senha}\n\nO membro pode trocar a senha no primeiro acesso.`)
    }

    // ---------- Dados "crus" (só dígitos) para o banco ----------
    const telefoneLimpo = somenteDigitos(telefone)
    const cepLimpo = somenteDigitos(cepMask)
    const numeroLimpo = data.numero?.trim() || null

    const payload = {
      nome: data.nome,
      email: data.email,
      user_id: userIdCriado,
      sexo: data.sexo,
      telefone: telefoneLimpo,
      cep: cepLimpo,
      logradouro: data.logradouro || null,
      numero: numeroLimpo,
      complemento: data.complemento || null,
      bairro: data.bairro || null,
      cidade: data.cidade || null,
      estado: data.estado || null,
      pode_incorporar: data.pode_incorporar,
      pode_cambonear: data.pode_cambonear,
      is_admin: data.is_admin,
      ativo: data.ativo,
    }

    let membroSalvo: Membro
    let userIdMembro: string | null = null

    if (editando && membroParaEditar) {
      const { data: atualizado, error } = await supabase
        .from("membros")
        .update(payload)
        .eq("id", membroParaEditar.id)
        .select()
        .single()
      if (error) { setErro(error.message); setSalvando(false); return }
      membroSalvo = atualizado as Membro

      const { data: membroComUserId } = await supabase
        .from("membros").select("user_id").eq("id", membroParaEditar.id).single()
      userIdMembro = membroComUserId?.user_id ?? null

      await supabase.from("membro_entidades").delete().eq("membro_id", membroParaEditar.id)
      if (entidadesSelecionadas.length > 0) {
        await supabase.from("membro_entidades").insert(
          entidadesSelecionadas.map((eid) => ({ membro_id: membroParaEditar.id, entidade_id: eid })),
        )
      }

      if (data.tambem_consulente) {
        await sincronizarConsulente(supabase, {
          nome: data.nome,
          email: data.email,
          sexo: data.sexo,
          telefone: telefoneLimpo,
          cep: cepLimpo,
          logradouro: data.logradouro || null,
          numero: numeroLimpo,
          complemento: data.complemento || null,
          bairro: data.bairro || null,
          cidade: data.cidade || null,
          estado: data.estado || null,
          ativo: data.ativo,
        }, meuMembro.terreiro_id, userIdMembro)
      }
    } else {
      const { data: novo, error } = await supabase
        .from("membros")
        .insert({ ...payload, terreiro_id: meuMembro.terreiro_id })
        .select()
        .single()
      if (error) { setErro(error.message); setSalvando(false); return }
      membroSalvo = novo as Membro
      userIdMembro = novo.user_id ?? null

      if (entidadesSelecionadas.length > 0) {
        await supabase.from("membro_entidades").insert(
          entidadesSelecionadas.map((eid) => ({ membro_id: novo.id, entidade_id: eid })),
        )
      }

      if (data.tambem_consulente) {
        await sincronizarConsulente(supabase, {
          nome: data.nome,
          email: data.email,
          sexo: data.sexo,
          telefone: telefoneLimpo,
          cep: cepLimpo,
          logradouro: data.logradouro || null,
          numero: numeroLimpo,
          complemento: data.complemento || null,
          bairro: data.bairro || null,
          cidade: data.cidade || null,
          estado: data.estado || null,
          ativo: data.ativo,
        }, meuMembro.terreiro_id, userIdMembro)
      }
    }

    setSalvando(false)
    reset()
    onSalvo(membroSalvo, editando)
  }

  async function handleRedefinirSenha() {
    if (!membroParaEditar) return
    if (novaSenha.length < 6 || !/[a-zA-Z]/.test(novaSenha) || !/[0-9]/.test(novaSenha)) {
      toast.error("A senha precisa ter 6+ caracteres, 1 letra e 1 número")
      return
    }
    setRedefinindo(true)
    const res = await redefinirSenhaMembro(membroParaEditar.id, novaSenha)
    setRedefinindo(false)
    if (res.ok) {
      toast.success(res.mensagem || "Senha redefinida com sucesso!")
      setNovaSenha("")
      setMostrarSenha(false)
    } else {
      toast.error(res.erro || "Erro ao redefinir senha")
    }
  }

  function handleFechar() {
    reset()
    setErro(null)
    setEntidadesSelecionadas([])
    setNovaSenha("")
    setBuscaEntidade("")
    setTelefone("")
    setCepMask("")
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">{editando ? "Editar membro" : "Novo membro"}</DialogTitle>
          <DialogDescription>{editando ? "Atualize os dados do membro" : "Cadastre um médium, cambone ou apoiador do terreiro"}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
          <div className="space-y-4">
            <Campo label="Nome completo" htmlFor="nome" erro={errors.nome?.message} obrigatorio>
              <Input id="nome" {...register("nome")} className="h-11 text-base" placeholder="Ex: Carlos Silva" autoComplete="name" />
            </Campo>
            <Campo label="E-mail" htmlFor="email" erro={errors.email?.message} obrigatorio>
              <Input id="email" type="email" {...register("email")} className="h-11 text-base" placeholder="exemplo@email.com" autoComplete="email" />
            </Campo>
            {!editando && (
              <Campo label="Senha Inicial" htmlFor="senha" dica="O membro usará esta senha no primeiro login." erro={errors.senha?.message} obrigatorio>
                <Input id="senha" type="password" {...register("senha")} className="h-11 text-base" placeholder="Ex: terreiro2026" autoComplete="new-password" />
              </Campo>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Telefone com máscara */}
              <Campo label="Telefone" htmlFor="telefone">
                <Input
                  id="telefone"
                  value={telefone}
                  onChange={(e) => handleTelefoneChange(e.target.value)}
                  className="h-11 text-base"
                  placeholder="(11) 99999-9999"
                  autoComplete="tel"
                  inputMode="tel"
                />
              </Campo>
              <Campo label="Sexo" erro={errors.sexo?.message} obrigatorio>
                <Select value={sexo ?? ""} onValueChange={(v) => setValue("sexo", v as "M" | "F")}>
                  <SelectTrigger className="h-11 text-base"><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="M">Masculino</SelectItem>
                    <SelectItem value="F">Feminino</SelectItem>
                  </SelectContent>
                </Select>
              </Campo>
            </div>
          </div>

          <div className="border-t pt-5 space-y-4">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Endereço</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Campo label="CEP" htmlFor="cep" dica="Preenche o resto automaticamente">
                  <div className="flex gap-2">
                    <Input
                      id="cep"
                      value={cepMask}
                      onChange={(e) => handleCepChange(e.target.value)}
                      placeholder="00000-000"
                      maxLength={9}
                      className="h-11 text-base"
                      inputMode="numeric"
                    />
                    <Button
                      type="button" variant="outline" size="icon"
                      onClick={() => handleBuscarCep()}
                      disabled={buscandoCep || !cepMask}
                      className="h-11 w-11 shrink-0"
                    >
                      {buscandoCep ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    </Button>
                  </div>
                </Campo>
              </div>
              <Campo label="Número" htmlFor="numero" dica="Se não tiver, escreva 's/n'" erro={errors.numero?.message}>
                <Input id="numero" {...register("numero")} className="h-11 text-base" placeholder="Ex: 123 ou s/n" />
              </Campo>
            </div>
            <Campo label="Logradouro (rua/avenida)" htmlFor="logradouro">
              <Input id="logradouro" {...register("logradouro")} className="h-11 text-base" />
            </Campo>
            <Campo label="Complemento" htmlFor="complemento">
              <Input id="complemento" {...register("complemento")} className="h-11 text-base" placeholder="Apto, bloco, casa..." />
            </Campo>
            <Campo label="Bairro" htmlFor="bairro">
              <Input id="bairro" {...register("bairro")} className="h-11 text-base" />
            </Campo>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-3">
                <Campo label="Cidade" htmlFor="cidade">
                  <Input id="cidade" {...register("cidade")} className="h-11 text-base" />
                </Campo>
              </div>
              <Campo label="UF" htmlFor="estado">
                <Input id="estado" maxLength={2} {...register("estado")} className="h-11 text-base uppercase" placeholder="SP" />
              </Campo>
            </div>
          </div>

          <div className="border-t pt-5 space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Funções no terreiro</h3>
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3.5">
              <Label htmlFor="pode_incorporar" className="text-sm font-medium cursor-pointer flex-1">Pode incorporar</Label>
              <Switch id="pode_incorporar" checked={podeIncorporar} onCheckedChange={(v) => setValue("pode_incorporar", v)} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3.5">
              <Label htmlFor="pode_cambonear" className="text-sm font-medium cursor-pointer flex-1">Pode cambonear</Label>
              <Switch id="pode_cambonear" checked={podeCambonear} onCheckedChange={(v) => setValue("pode_cambonear", v)} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3.5 border-amber-200 bg-amber-50/50 dark:bg-amber-950/30">
              <Label htmlFor="is_admin" className="text-sm font-medium cursor-pointer flex-1">É admin do terreiro</Label>
              <Switch id="is_admin" checked={isAdmin} onCheckedChange={(v) => setValue("is_admin", v)} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3.5">
              <Label htmlFor="ativo" className="text-sm font-medium cursor-pointer flex-1">Membro ativo</Label>
              <Switch id="ativo" checked={ativo} onCheckedChange={(v) => setValue("ativo", v)} />
            </div>
          </div>

          {podeIncorporar && (
            <div className="border-t pt-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-1">Entidades que incorpora</h3>
                <p className="text-xs text-muted-foreground mb-3">Busque e selecione as entidades que este membro recebe.</p>
                <div className="relative">
                  <Input
                    value={buscaEntidade}
                    onChange={(e) => setBuscaEntidade(e.target.value)}
                    onFocus={() => setMostrarSugestoes(true)}
                    onBlur={() => setTimeout(() => setMostrarSugestoes(false), 200)}
                    placeholder="Clique para ver todas ou digite para buscar..."
                    className="h-11 text-base"
                    disabled={carregandoEntidades}
                  />
                  {mostrarSugestoes && (
                    <div className="absolute z-50 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {entidadesFiltradas.length === 0 ? (
                        <p className="p-3 text-sm text-muted-foreground">
                          {buscaEntidade ? "Nenhuma entidade encontrada." : "Todas as entidades já foram selecionadas."}
                        </p>
                      ) : (
                        entidadesFiltradas.map((e) => (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => { toggleEntidade(e.id); setBuscaEntidade("") }}
                            className="w-full text-left p-3 hover:bg-amber-50 border-b last:border-0 text-sm flex items-center gap-2"
                          >
                            <span className="font-medium">{e.nome}</span>
                            {e.linha && <span className="text-xs text-muted-foreground">({e.linha})</span>}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {entidadesSelecionadas.map((id) => {
                    const ent = entidades.find((e) => e.id === id)
                    if (!ent) return null
                    return (
                      <span key={id} className="inline-flex items-center gap-1 bg-green-100 text-green-800 border border-green-300 px-3 py-1 rounded-full text-sm">
                        {ent.nome}
                        <button type="button" onClick={() => toggleEntidade(id)} className="hover:bg-green-200 rounded-full p-0.5 transition-colors">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    )
                  })}
                  {entidadesSelecionadas.length === 0 && (
                    <p className="text-xs text-muted-foreground">Nenhuma entidade selecionada ainda.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="border-t pt-5">
            <div className="flex items-start justify-between gap-3 rounded-lg border p-3.5">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Label htmlFor="tambem_consulente" className="text-sm font-medium cursor-pointer">Também é consulente</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" className="shrink-0">
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p className="text-xs">Cria automaticamente um registro de consulente com os mesmos dados (se ainda não existir). Assim esta pessoa pode ser reservada e atendida numa gira.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Aparece na lista de consulentes também</p>
              </div>
              <Switch id="tambem_consulente" checked={tambemConsulente} onCheckedChange={(v) => setValue("tambem_consulente", v)} />
            </div>
          </div>

          {editando && (
            <div className="border-t pt-5 space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-amber-700" />
                <h3 className="text-sm font-semibold">Redefinir senha do membro</h3>
              </div>
              <Campo label="Nova senha" htmlFor="nova-senha-membro" dica="Mínimo 6 caracteres, com 1 letra e 1 número">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="nova-senha-membro"
                      type={mostrarSenha ? "text" : "password"}
                      value={novaSenha}
                      onChange={(e) => setNovaSenha(e.target.value)}
                      placeholder="Ex: terreiro2026"
                      className="h-11 text-base pr-12"
                      autoComplete="new-password"
                      disabled={redefinindo}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha(!mostrarSenha)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                      tabIndex={-1}
                    >
                      {mostrarSenha ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <Button
                    type="button" variant="outline" onClick={handleRedefinirSenha
                      }
                    disabled={!novaSenha || redefinindo}
                    className="h-11 shrink-0"
                  >
                    {redefinindo ? <Loader2 className="h-4 w-4 animate-spin" /> : "Redefinir"}
                  </Button>
                </div>
              </Campo>
            </div>
          )}

          {erro && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
              {erro}
            </div>
          )}

          <DialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-2">
            <Button type="button" variant="outline" onClick={handleFechar} className="w-full sm:w-auto h-11">
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando} className="w-full sm:w-auto h-11">
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editando ? "Salvar alterações" : "Cadastrar membro"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}