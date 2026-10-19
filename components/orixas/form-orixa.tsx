"use client"

import { useState, useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import { uploadImagem, pathFromUrl, deletarImagem } from "@/lib/storage"
import { SeletorCores } from "@/components/seletor-cores"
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
import { Loader2, Upload, X, Image as ImageIcon } from "lucide-react"
import type { Orixa } from "./lista-orixas"

const DIAS_SEMANA = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
]

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
]

const schema = z.object({
  nome: z.string().min(2, "Nome muito curto"),
  saudacao: z.string().optional(),
  dia_semana: z.string().optional(),
  data_comemoracao_dia: z.string().optional(),
  data_comemoracao_mes: z.string().optional(),
  cores: z.string().optional(),
  contas: z.string().optional(),
  descricao: z.string().optional(),
  ativo: z.boolean(),
  ordem: z.string().optional(),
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

export function FormOrixa({
  aberto,
  onFechar,
  onSalvo,
  orixaParaEditar,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (o: Orixa, editando: boolean) => void
  orixaParaEditar?: Orixa | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [imagemUrl, setImagemUrl] = useState<string | null>(null)
  const [imagemPath, setImagemPath] = useState<string | null>(null)
  const [enviandoImagem, setEnviandoImagem] = useState(false)
  const inputFileRef = useRef<HTMLInputElement>(null)

  const editando = !!orixaParaEditar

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
      saudacao: "",
      dia_semana: "",
      data_comemoracao_dia: "",
      data_comemoracao_mes: "",
      cores: "",
      contas: "",
      descricao: "",
      ativo: true,
      ordem: "",
    },
  })

  const diaSemana = watch("dia_semana")
  const diaComemoracao = watch("data_comemoracao_dia")
  const mesComemoracao = watch("data_comemoracao_mes")
  const cores = watch("cores")
  const contas = watch("contas")
  const ativo = watch("ativo")

  useEffect(() => {
    if (aberto && orixaParaEditar) {
      reset({
        nome: orixaParaEditar.nome,
        saudacao: orixaParaEditar.saudacao ?? "",
        dia_semana: orixaParaEditar.dia_semana ?? "",
        data_comemoracao_dia:
          orixaParaEditar.data_comemoracao_dia?.toString() ?? "",
        data_comemoracao_mes:
          orixaParaEditar.data_comemoracao_mes?.toString() ?? "",
        cores: (orixaParaEditar.cores ?? []).join(", "),
        contas: (orixaParaEditar.contas ?? []).join(", "),
        descricao: orixaParaEditar.descricao ?? "",
        ativo: orixaParaEditar.ativo,
        ordem: orixaParaEditar.ordem?.toString() ?? "",
      })
      setImagemUrl(orixaParaEditar.imagem_url)
      setImagemPath(
        orixaParaEditar.imagem_url
          ? pathFromUrl(orixaParaEditar.imagem_url)
          : null
      )
    } else if (aberto && !orixaParaEditar) {
      reset({
        nome: "",
        saudacao: "",
        dia_semana: "",
        data_comemoracao_dia: "",
        data_comemoracao_mes: "",
        cores: "",
        contas: "",
        descricao: "",
        ativo: true,
        ordem: "",
      })
      setImagemUrl(null)
      setImagemPath(null)
    }
  }, [aberto, orixaParaEditar, reset])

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

    const resultado = await uploadImagem(arquivo, "orixas", meuMembro.terreiro_id)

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

  function parseLista(texto: string | undefined): string[] {
    if (!texto) return []
    return texto
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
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
      imagem_url: imagemUrl,
      cores: parseLista(data.cores),
      contas: parseLista(data.contas),
      dia_semana: data.dia_semana || null,
      data_comemoracao_dia: data.data_comemoracao_dia
        ? parseInt(data.data_comemoracao_dia)
        : null,
      data_comemoracao_mes: data.data_comemoracao_mes
        ? parseInt(data.data_comemoracao_mes)
        : null,
      saudacao: data.saudacao || null,
      descricao: data.descricao || null,
      ativo: data.ativo,
      ordem: data.ordem ? parseInt(data.ordem) : 999,
    }

    let orixaSalvo: Orixa

    if (editando && orixaParaEditar) {
      const { data: atualizado, error } = await supabase
        .from("orixas")
        .update(payload)
        .eq("id", orixaParaEditar.id)
        .select()
        .single()

      if (error) {
        setErro(error.message)
        setSalvando(false)
        return
      }
      orixaSalvo = atualizado as Orixa
    } else {
      const { data: novo, error } = await supabase
        .from("orixas")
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
      orixaSalvo = novo as Orixa
    }

    setSalvando(false)
    reset()
    setImagemUrl(null)
    setImagemPath(null)
    onSalvo(orixaSalvo, editando)
  }

  function handleFechar() {
    reset()
    setErro(null)
    setImagemUrl(null)
    setImagemPath(null)
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="w-[calc(100vw-1rem)] max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {editando ? "Editar orixá" : "Novo orixá"}
          </DialogTitle>
          <DialogDescription>
            {editando
              ? "Atualize os dados do orixá"
              : "Cadastre um orixá do terreiro"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
          {/* IMAGEM */}
          <div>
            <Label className="text-sm font-medium">Imagem do orixá</Label>
            <div className="mt-2 flex flex-col sm:flex-row items-start gap-4">
              <div className="w-full sm:w-32 h-32 border rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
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
              <div className="flex-1 space-y-2 w-full">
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
                    className="h-10"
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
                      className="h-10"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remover
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG ou WEBP. Máx 5MB. Comprimida automaticamente.
                </p>
              </div>
            </div>
          </div>

          {/* DADOS PRINCIPAIS */}
          <div className="border-t pt-5 space-y-4">
            <Campo label="Nome" htmlFor="nome" erro={errors.nome?.message} obrigatorio>
              <Input
                id="nome"
                {...register("nome")}
                placeholder="Ex: Ogum"
                className="h-11 text-base"
              />
            </Campo>

            <Campo
              label="Ordem de exibição"
              htmlFor="ordem"
              dica="Menor número aparece primeiro. Deixe vazio pro final da lista."
            >
              <Input
                id="ordem"
                type="number"
                min="1"
                {...register("ordem")}
                placeholder="Ex: 1, 2, 3..."
                className="h-11 text-base"
              />
            </Campo>

            <Campo
              label="Saudação"
              htmlFor="saudacao"
              dica="Como os filhos saúdam esse orixá"
            >
              <Input
                id="saudacao"
                {...register("saudacao")}
                placeholder="Ex: Ogum Yê!"
                className="h-11 text-base"
              />
            </Campo>
          </div>

          {/* DIA E COMEMORAÇÃO */}
          <div className="border-t pt-5 space-y-4">
            <Campo label="Dia da semana">
              <Select
                value={diaSemana}
                onValueChange={(v) => setValue("dia_semana", v)}
              >
                <SelectTrigger className="h-11 text-base">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {DIAS_SEMANA.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Campo>

            <div>
              <Label className="text-sm font-medium">
                Data de comemoração
              </Label>
              <div className="grid grid-cols-2 gap-3 mt-1.5">
                <Select
                  value={diaComemoracao}
                  onValueChange={(v) => setValue("data_comemoracao_dia", v)}
                >
                  <SelectTrigger className="h-11 text-base">
                    <SelectValue placeholder="Dia" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <SelectItem key={d} value={d.toString()}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={mesComemoracao}
                  onValueChange={(v) => setValue("data_comemoracao_mes", v)}
                >
                  <SelectTrigger className="h-11 text-base">
                    <SelectValue placeholder="Mês" />
                  </SelectTrigger>
                  <SelectContent>
                    {MESES.map((m, i) => (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* CORES E CONTAS */}
          <div className="border-t pt-5 space-y-4">
            <SeletorCores
              label="Cores"
              value={cores ?? ""}
              onChange={(v) => setValue("cores", v)}
            />

            <SeletorCores
              label="Contas (guias)"
              value={contas ?? ""}
              onChange={(v) => setValue("contas", v)}
              placeholder="Ex: azul escuro, vermelho, cristal"
            />
          </div>

          {/* DESCRIÇÃO */}
          <div className="border-t pt-5">
            <Campo label="Descrição" htmlFor="descricao">
              <Textarea
                id="descricao"
                {...register("descricao")}
                rows={4}
                placeholder="Informações sobre o orixá..."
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
                  Orixá ativo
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
              disabled={salvando || enviandoImagem}
              className="w-full sm:w-auto h-11"
            >
              {salvando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editando ? "Salvar alterações" : "Cadastrar orixá"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}