'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { buscarCEP, formatarCEP } from '@/lib/cep'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2, Search } from 'lucide-react'

const schema = z.object({
  nome: z.string().min(2, 'Nome muito curto'),
  email: z.string().email('E-mail inválido'),
  sexo: z.enum(['M', 'F'], { message: 'Selecione o sexo' }),
  telefone: z.string().optional(),
  cep: z.string().optional(),
  logradouro: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  pode_incorporar: z.boolean().default(false),
  pode_cambonear: z.boolean().default(true),
  is_admin: z.boolean().default(false),
  ativo: z.boolean().default(true),
})

type FormData = z.infer<typeof schema>

type Membro = {
  id: string
  nome: string
  email: string | null
  telefone: string | null
  sexo: 'M' | 'F' | null
  cep: string | null
  is_admin: boolean
  ativo: boolean
  pode_incorporar: boolean
  pode_cambonear: boolean
}

export function FormMembro({
  aberto,
  onFechar,
  onSalvo,
  membroParaEditar,
}: {
  aberto: boolean
  onFechar: () => void
  onSalvo: (membro: Membro) => void
  membroParaEditar?: Membro | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [buscandoCep, setBuscandoCep] = useState(false)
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
      nome: '',
      email: '',
      sexo: undefined,
      telefone: '',
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
      pode_incorporar: false,
      pode_cambonear: true,
      is_admin: false,
      ativo: true,
    },
  })

  const cep = watch('cep')
  const podeIncorporar = watch('pode_incorporar')
  const podeCambonear = watch('pode_cambonear')
  const isAdmin = watch('is_admin')
  const ativo = watch('ativo')

  async function handleBuscarCep() {
    if (!cep) return
    setBuscandoCep(true)
    const endereco = await buscarCEP(cep)
    setBuscandoCep(false)

    if (!endereco) {
      setErro('CEP não encontrado')
      return
    }

    setValue('logradouro', endereco.logradouro)
    setValue('bairro', endereco.bairro)
    setValue('cidade', endereco.cidade)
    setValue('estado', endereco.estado)
    setErro(null)
  }

  async function onSubmit(data: FormData) {
    setSalvando(true)
    setErro(null)

    const supabase = createClient()

    // Pega terreiro_id do usuário logado
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setErro('Usuário não autenticado')
      setSalvando(false)
      return
    }

    const { data: meuMembro } = await supabase
      .from('membros')
      .select('terreiro_id')
      .eq('user_id', user.id)
      .single()

    if (!meuMembro) {
      setErro('Terreiro não encontrado')
      setSalvando(false)
      return
    }

    const { data: novo, error } = await supabase
      .from('membros')
      .insert({
        ...data,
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
    onSalvo(novo as Membro)
  }

  function handleFechar() {
    reset()
    setErro(null)
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo membro</DialogTitle>
          <DialogDescription>
            Cadastre um médium, cambone ou apoiador do terreiro
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Dados básicos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input id="nome" {...register('nome')} />
              {errors.nome && (
                <p className="text-xs text-red-500 mt-1">{errors.nome.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="email">E-mail *</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input id="telefone" {...register('telefone')} />
            </div>

            <div>
              <Label>Sexo *</Label>
              <Select
                value={watch('sexo')}
                onValueChange={(v) => setValue('sexo', v as 'M' | 'F')}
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
                <p className="text-xs text-red-500 mt-1">{errors.sexo.message}</p>
              )}
            </div>
          </div>

          {/* Endereço */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-medium mb-3">Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="cep">CEP</Label>
                <div className="flex gap-2">
                  <Input
                    id="cep"
                    value={cep ?? ''}
                    onChange={(e) =>
                      setValue('cep', formatarCEP(e.target.value))
                    }
                    placeholder="00000-000"
                    maxLength={9}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={handleBuscarCep}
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
                <Input id="logradouro" {...register('logradouro')} />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="numero">Número</Label>
                <Input id="numero" {...register('numero')} />
              </div>

              <div className="md:col-span-4">
                <Label htmlFor="complemento">Complemento</Label>
                <Input id="complemento" {...register('complemento')} />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="bairro">Bairro</Label>
                <Input id="bairro" {...register('bairro')} />
              </div>

              <div className="md:col-span-3">
                <Label htmlFor="cidade">Cidade</Label>
                <Input id="cidade" {...register('cidade')} />
              </div>

              <div className="md:col-span-1">
                <Label htmlFor="estado">UF</Label>
                <Input id="estado" maxLength={2} {...register('estado')} />
              </div>
            </div>
          </div>

          {/* Funções */}
          <div className="border-t pt-4 space-y-3">
            <h3 className="text-sm font-medium">Funções</h3>

            <div className="flex items-center justify-between">
              <Label htmlFor="pode_incorporar">Pode incorporar</Label>
              <Switch
                id="pode_incorporar"
                checked={podeIncorporar}
                onCheckedChange={(v) => setValue('pode_incorporar', v)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="pode_cambonear">Pode cambonear</Label>
              <Switch
                id="pode_cambonear"
                checked={podeCambonear}
                onCheckedChange={(v) => setValue('pode_cambonear', v)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="is_admin">É admin do terreiro</Label>
              <Switch
                id="is_admin"
                checked={isAdmin}
                onCheckedChange={(v) => setValue('is_admin', v)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="ativo">Ativo</Label>
              <Switch
                id="ativo"
                checked={ativo}
                onCheckedChange={(v) => setValue('ativo', v)}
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
              Cadastrar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}