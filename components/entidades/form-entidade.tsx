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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editando ? "Editar entidade" : "Nova entidade"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados da entidade"
              : "Cadastre uma entidade espiritual do terreiro"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="nome">Nome *</Label>
            <Input
              id="nome"
              {...register("nome")}
              placeholder="Ex: Caboclo Sete Flechas"
            />
            {errors.nome && (
              <p className="text-xs text-red-500 mt-1">{errors.nome.message}</p>
            )}
          </div>

          <div>
            <Label>Linha *</Label>
            <Select
              value={linha || ""}
              onValueChange={(v) => setValue("linha", v)}
            >
              <SelectTrigger>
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
            {errors.linha && (
              <p className="text-xs text-red-500 mt-1">
                {errors.linha.message}
              </p>
            )}
          </div>

          {linha === "Outra" && (
            <div>
              <Label htmlFor="linha_outra">Qual linha? *</Label>
              <Input
                id="linha_outra"
                {...register("linha_outra")}
                placeholder="Ex: Caboclo de Ogum"
              />
            </div>
          )}

          <div>
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              {...register("observacoes")}
              placeholder="Informações adicionais sobre a entidade..."
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <Label htmlFor="ativo">Ativa</Label>
            <Switch
              id="ativo"
              checked={ativo}
              onCheckedChange={(v) => setValue("ativo", v)}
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