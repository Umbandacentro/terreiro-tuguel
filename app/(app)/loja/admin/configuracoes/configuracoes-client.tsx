'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { salvarConfiguracoesLoja } from '@/lib/actions/loja/configuracoes'

type ConfigData = {
  nome_loja: string
  descricao: string
  ativo: boolean
  pix_chave: string
  pix_tipo: string
  pix_titular: string
  whatsapp_contato: string
  modo_entrega: string
}

export function ConfiguracoesClient({ initialData }: { initialData: ConfigData }) {
  const [pending, startTransition] = useTransition()
  
  // Estados controlados
  const [ativo, setAtivo] = useState(initialData.ativo)
  const [whatsapp, setWhatsapp] = useState(initialData.whatsapp_contato || '')

  // Função de Máscara do WhatsApp (formato: (XX) XXXXX-XXXX)
  function mascaraTelefone(value: string) {
    if (!value) return ''
    let v = value.replace(/\D/g, '') // Remove tudo que não for número
    v = v.substring(0, 11) // Limita a 11 dígitos (DDD + 9 dígitos)
    if (v.length > 2) {
      v = `(${v.substring(0, 2)}) ${v.substring(2)}`
    }
    if (v.length > 10) { // Se tiver 9º dígito, coloca o traço
      v = `${v.substring(0, 10)}-${v.substring(10)}`
    } else if (v.length > 9) { // Se for telefone fixo (8 dígitos)
       v = `${v.substring(0, 9)}-${v.substring(9)}`
    }
    return v
  }

  function handleSalvar(formData: FormData) {
    formData.append('ativo', String(ativo))

    startTransition(async () => {
      const res = await salvarConfiguracoesLoja(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success('Configurações salvas com sucesso!')
    })
  }

  return (
    <form action={handleSalvar} className="space-y-8 max-w-3xl">
      
      {/* BLOCO 1: Status e Identidade */}
      <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <h2 className="text-lg font-semibold">Status da Loja</h2>
            <p className="text-sm text-muted-foreground">Ative para que os produtos fiquem visíveis ao público.</p>
          </div>
          <Switch checked={ativo} onCheckedChange={setAtivo} />
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label>Nome da Loja</Label>
            <Input name="nome_loja" defaultValue={initialData.nome_loja} placeholder="Ex: Loja do Caboclo Pena Branca" />
          </div>
          <div className="space-y-2">
            <Label>Descrição Curta</Label>
            <Textarea name="descricao" defaultValue={initialData.descricao} placeholder="Artigos religiosos feitos com carinho e fundamento..." rows={2} />
          </div>
        </div>
      </div>

      {/* BLOCO 2: Pagamento */}
      <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Pagamento (PIX)</h2>
          <p className="text-sm text-muted-foreground">Os clientes farão o PIX direto para esta chave.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Tipo de Chave PIX</Label>
            <Select name="pix_tipo" defaultValue={initialData.pix_tipo || 'aleatoria'}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cpf">CPF</SelectItem>
                <SelectItem value="cnpj">CNPJ</SelectItem>
                <SelectItem value="email">E-mail</SelectItem>
                <SelectItem value="telefone">Celular</SelectItem>
                <SelectItem value="aleatoria">Chave Aleatória</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Chave PIX</Label>
            <Input name="pix_chave" defaultValue={initialData.pix_chave} placeholder="Sua chave aqui" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Nome do Titular da Conta</Label>
            <Input name="pix_titular" defaultValue={initialData.pix_titular} placeholder="Como aparece no banco" />
          </div>
        </div>
      </div>

      {/* BLOCO 3: Entrega e Contato */}
      <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Entrega e Contato</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>WhatsApp para Contato</Label>
            <div className="relative">
              {/* Ícone do WhatsApp */}
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-600"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              
              <Input 
                name="whatsapp_contato" 
                value={whatsapp}
                onChange={(e) => setWhatsapp(mascaraTelefone(e.target.value))}
                placeholder="(11) 99999-9999" 
                maxLength={15}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Modo de Entrega</Label>
            <Select name="modo_entrega" defaultValue={initialData.modo_entrega || 'retirada'}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="retirada">Apenas Retirada no Terreiro</SelectItem>
                <SelectItem value="envio">Apenas Envio (Combinar)</SelectItem>
                <SelectItem value="ambos">Retirada e Envio</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending} size="lg" className="w-full sm:w-auto">
          {pending ? 'Salvando...' : 'Salvar Configurações'}
        </Button>
      </div>

    </form>
  )
}