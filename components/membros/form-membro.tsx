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
import { Loader2, Search } from "lucide-react"
import type { Membro } from "./lista-membros"

const schema = z.object({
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
})

type FormData = z.infer<typeof schema>

type Entidade = {
  id: string
  nome: string
  linha: string | null
}

export function FormMembro({
  aberto,
  onFechar,
  onSalvo,
  membroParaEditar,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (membro: Membro, editando: boolean) => void
  membroParaEditar?: Membro | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [buscandoCep, setBuscandoCep] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [entidades, setEntidades] = useState<Entidade[]>([])
  const [entidadesSelecionadas, setEntidadesSelecionadas] = useState<string[]>(
    []
  )
  const [carregandoEntidades, setCarregandoEntidades] = useState(false)

  const editando = !!membroParaEditar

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
      cep: "",
      logradouro: "",
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      estado: "",
      pode_incorporar: false,
      pode_cambonear: true,
      is_admin: false,
      ativo: true,
    },
  })

  const cep = watch("cep")
  const sexo = watch("sexo")
  const podeIncorporar = watch("pode_incorporar")
  const podeCambonear = watch("pode_cambonear")
  const isAdmin = watch("is_admin")
  const ativo = watch("ativo")

  // Carrega entidades e vínculos quando abre
  useEffect(() => {
    if (!aberto) return

    async function carregar() {
      setCarregandoEntidades(true)
      const supabase = createClient()

      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        setCarregandoEntidades(false)
        return
      }

      const { data: meuMembro } = await supabase
        .from("membros")
        .select("terreiro_id")
        .eq("user_id", user.id)
        .single()

      if (!meuMembro) {
        setCarregandoEntidades(false)
        return
      }

      const { data: entidadesData } = await supabase
        .from("entidades")
        .select("id, nome, linha")
        .eq("terreiro_id", meuMembro.terreiro_id)
        .eq("ativo", true)
        .order("nome", { ascending: true })

      setEntidades(entidadesData ?? [])

      if (membroParaEditar) {
        const { data: vinculos } = await supabase
          .from("membro_entidades")
          .select("entidade_id")
          .eq("membro_id", membroParaEditar.id)

        setEntidadesSelecionadas((vinculos ?? []).map((v) => v.entidade_id))
      } else {
        setEntidadesSelecionadas([])
      }

      setCarregandoEntidades(false)
    }

    carregar()
  }, [aberto, membroParaEditar])

  // Carrega dados do membro no formulário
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
      })
    } else if (aberto && !membroParaEditar) {
      reset({
        nome: "",
        email: "",
        sexo: undefined,
        telefone: "",
        cep: "",
        logradouro: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "",
        pode_incorporar: false,
        pode_cambonear: true,
        is_admin: false,
        ativo: true,
      })
    }
  }, [aberto, membroParaEditar, reset])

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

  function toggleEntidade(id: string) {
    setEntidadesSelecionadas((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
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

    const payload = {
      nome: data.nome,
      email: data.email,
      sexo: data.sexo,
      telefone: data.telefone || null,
      cep: data.cep || null,
      logradouro: data.logradouro || null,
      numero: data.numero || null,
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

    if (editando && membroParaEditar) {
      const { data: atualizado, error } = await supabase
        .from("membros")
        .update(payload)
        .eq("id", membroParaEditar.id)
        .select()
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      membroSalvo = atualizado as Membro

      await supabase
        .from("membro_entidades")
        .delete()
        .eq("membro_id", membroParaEditar.id)

      if (entidadesSelecionadas.length > 0) {
        await supabase.from("membro_entidades").insert(
          entidadesSelecionadas.map((eid) => ({
            membro_id: membroParaEditar.id,
            entidade_id: eid,
          }))
        )
      }
    } else {
      const { data: novo, error } = await supabase
        .from("membros")
        .insert({
          ...payload,
          terreiro_id: meuMembro.terreiro_id,
        })
        .select()
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      membroSalvo = novo as Membro

      if (entidadesSelecionadas.length > 0) {
        await supabase.from("membro_entidades").insert(
          entidadesSelecionadas.map((eid) => ({
            membro_id: novo.id,
            entidade_id: eid,
          }))
        )
      }
    }

    setSalvando(false)
    reset()
    onSalvo(membroSalvo, editando)
  }

  function handleFechar() {
    reset()
    setErro(null)
    setEntidadesSelecionadas([])
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editando ? "Editar membro" : "Novo membro"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados do membro"
              : "Cadastre um médium, cambone ou apoiador do terreiro"}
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
            <h3 className="text-sm font-medium">Funções</h3>

            <div className="flex items-center justify-between">
              <Label htmlFor="pode_incorporar">Pode incorporar</Label>
              <Switch
                id="pode_incorporar"
                checked={podeIncorporar}
                onCheckedChange={(v) => setValue("pode_incorporar", v)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="pode_cambonear">Pode cambonear</Label>
              <Switch
                id="pode_cambonear"
                checked={podeCambonear}
                onCheckedChange={(v) => setValue("pode_cambonear", v)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="is_admin">É admin do terreiro</Label>
              <Switch
                id="is_admin"
                checked={isAdmin}
                onCheckedChange={(v) => setValue("is_admin", v)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="ativo">Ativo</Label>
              <Switch
                id="ativo"
                checked={ativo}
                onCheckedChange={(v) => setValue("ativo", v)}
              />
            </div>
          </div>

          {podeIncorporar && (
            <div className="border-t pt-4">
              <h3 className="text-sm font-medium mb-1">
                Entidades que incorpora
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Marque todas as entidades que este membro recebe
              </p>

              {carregandoEntidades ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Carregando entidades...
                </div>
              ) : entidades.length === 0 ? (
                <p className="text-sm text-amber-600">
                  Nenhuma entidade cadastrada ainda. Cadastre em{" "}
                  <strong>Entidades</strong> primeiro.
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto border rounded-lg p-3 space-y-2">
                  {entidades.map((e) => (
                    <label
                      key={e.id}
                      className="flex items-center gap-3 cursor-pointer hover:bg-accent rounded p-2"
                    >
                      <input
                        type="checkbox"
                        checked={entidadesSelecionadas.includes(e.id)}
                        onChange={() => toggleEntidade(e.id)}
                        className="h-4 w-4"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium">{e.nome}</span>
                        {e.linha && (
                          <span className="text-xs text-muted-foreground ml-2">
                            ({e.linha})
                          </span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {entidadesSelecionadas.length > 0 && (
                <p className="text-xs text-muted-foreground mt-2">
                  {entidadesSelecionadas.length}{" "}
                  {entidadesSelecionadas.length === 1
                    ? "entidade selecionada"
                    : "entidades selecionadas"}
                </p>
              )}
            </div>
          )}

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