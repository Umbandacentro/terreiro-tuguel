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
import { Loader2 } from "lucide-react"
import type { Entidade } from "./lista-entidades"

const LINHAS = [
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
  "Outra",
] as const

const schema = z.object({
  nome: z.string().min(2, "Nome muito curto"),
  linha: z.string().min(1, "Selecione a linha"),
  linha_outra: z.string().optional(),
  observacoes: z.string().optional(),
  ativo: z.boolean(),
})

type FormData = z.infer<typeof schema>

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

export function FormEntidade({
  aberto,
  onFechar,
  onSalvo,
  entidadeParaEditar,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (e: Entidade, editando: boolean) => void
  entidadeParaEditar?: Entidade | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const editando = !!entidadeParaEditar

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
      linha: "",
      linha_outra: "",
      observacoes: "",
      ativo: true,
    },
  })

  const linha = watch("linha")
  const ativo = watch("ativo")

  useEffect(() => {
    if (aberto && entidadeParaEditar) {
      const isLinhaFixa = LINHAS.includes(
        entidadeParaEditar.linha as (typeof LINHAS)[number]
      )
      reset({
        nome: entidadeParaEditar.nome,
        linha: isLinhaFixa ? entidadeParaEditar.linha ?? "" : "Outra",
        linha_outra: isLinhaFixa ? "" : entidadeParaEditar.linha ?? "",
        observacoes: entidadeParaEditar.observacoes ?? "",
        ativo: entidadeParaEditar.ativo,
      })
    } else if (aberto && !entidadeParaEditar) {
      reset({
        nome: "",
        linha: "",
        linha_outra: "",
        observacoes: "",
        ativo: true,
      })
    }
  }, [aberto, entidadeParaEditar, reset])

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

    const linhaFinal =
      data.linha === "Outra" && data.linha_outra
        ? data.linha_outra
        : data.linha

    const payload = {
      nome: data.nome,
      linha: linhaFinal,
      observacoes: data.observacoes || null,
      ativo: data.ativo,
    }

    let entidadeSalva: Entidade

    if (editando && entidadeParaEditar) {
      const { data: atualizada, error } = await supabase
        .from("entidades")
        .update(payload)
        .eq("id", entidadeParaEditar.id)
        .select()
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      entidadeSalva = atualizada as Entidade
    } else {
      const { data: nova, error } = await supabase
        .from("entidades")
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
      entidadeSalva = nova as Entidade
    }

    setSalvando(false)
    reset()
    onSalvo(entidadeSalva, editando)
  }

  function handleFechar() {
    reset()
    setErro(null)
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-lg max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {editando ? "Editar entidade" : "Nova entidade"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados da entidade"
              : "Cadastre uma entidade espiritual do terreiro"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
          {/* IDENTIFICAÇÃO */}
          <div className="space-y-4">
            <Campo
              label="Nome"
              htmlFor="nome"
              erro={errors.nome?.message}
              obrigatorio
            >
              <Input
                id="nome"
                {...register("nome")}
                placeholder="Ex: Caboclo Sete Flechas"
                className="h-11 text-base"
              />
            </Campo>

            <Campo label="Linha" erro={errors.linha?.message} obrigatorio>
              <Select
                value={linha || ""}
                onValueChange={(v) => setValue("linha", v)}
              >
                <SelectTrigger className="h-11 text-base">
                  <SelectValue placeholder="Selecione a linha" />
                </SelectTrigger>
                <SelectContent>
                  {LINHAS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Campo>

            {linha === "Outra" && (
              <Campo
                label="Qual linha?"
                htmlFor="linha_outra"
                dica="Escreva o nome da linha espiritual"
                obrigatorio
              >
                <Input
                  id="linha_outra"
                  {...register("linha_outra")}
                  placeholder="Ex: Caboclo de Ogum"
                  className="h-11 text-base"
                />
              </Campo>
            )}
          </div>

          {/* OBSERVAÇÕES */}
          <div className="border-t pt-5">
            <Campo
              label="Observações"
              htmlFor="observacoes"
              dica="Informações adicionais sobre a entidade (opcional)"
            >
              <Textarea
                id="observacoes"
                {...register("observacoes")}
                placeholder="Ex: entidade que trabalha com cura..."
                rows={4}
                className="text-base resize-none"
              />
            </Campo>
          </div>

          {/* ATIVO */}
          <div className="border-t pt-5">
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3.5">
              <div>
                <Label
                  htmlFor="ativo"
                  className="text-sm font-medium cursor-pointer"
                >
                  Entidade ativa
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
              disabled={salvando}
              className="w-full sm:w-auto h-11"
            >
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editando ? "Salvar alterações" : "Cadastrar entidade"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}