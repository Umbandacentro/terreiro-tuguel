"use client"

import { useState } from "react"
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

type Entidade = {
  id: string
  nome: string
  linha: string | null
  ativo: boolean
  observacoes: string | null
}

export function FormEntidade({
  aberto,
  onFechar,
  onSalvo,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (e: Entidade) => void
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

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

    // Define o valor final da linha
    const linhaFinal =
      data.linha === "Outra" && data.linha_outra
        ? data.linha_outra
        : data.linha

    const { data: nova, error } = await supabase
      .from("entidades")
      .insert({
        nome: data.nome,
        linha: linhaFinal,
        observacoes: data.observacoes || null,
        ativo: data.ativo,
        terreiro_id: meuMembro.terreiro_id,
      })
      .select()
      .single()

    setSalvando(false)

    if (error) {
      setErro(error.message)
      return
    }

    reset()
    onSalvo(nova as Entidade)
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
          <DialogTitle>Nova entidade</DialogTitle>
          <DialogDescription>
            Cadastre uma entidade espiritual do terreiro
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
              value={linha}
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
              <p className="text-xs text-red-500 mt-1">{errors.linha.message}</p>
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
              Cadastrar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}