'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { aprovarPedido, recusarPedido } from '@/lib/actions/loja/pedidos_admin'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, CheckCircle2, XCircle, Clock } from 'lucide-react'

export function PedidosClient({ pedidos }: { pedidos: any[] }) {
  const [pending, startTransition] = useTransition()

  function handleAprovar(id: string) {
    if (!confirm('Confirmar que o PIX foi recebido?')) return
    startTransition(async () => {
      const res = await aprovarPedido(id)
      if (!res.ok) toast.error(res.error)
      else toast.success('Pedido aprovado e estoque atualizado!')
    })
  }

  function handleRecusar(id: string) {
    if (!confirm('Recusar este pedido? O comprovante será invalidado.')) return
    startTransition(async () => {
      const res = await recusarPedido(id)
      if (!res.ok) toast.error(res.error)
      else toast.success('Pedido recusado.')
    })
  }

  const statusColors: Record<string, string> = {
    aguardando_pagamento: 'bg-amber-100 text-amber-800',
    pago: 'bg-green-100 text-green-800',
    cancelado: 'bg-red-100 text-red-800',
  }

  if (pedidos.length === 0) {
    return <div className="text-center py-12 text-muted-foreground border rounded-lg bg-card">Nenhum pedido recebido ainda.</div>
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {pedidos.map((pedido) => {
        const comprovante = pedido.comprovantes_pix?.[0]
        const isPdf = comprovante?.imagem_url?.toLowerCase().endsWith('.pdf')

        return (
          <div key={pedido.id} className="border rounded-xl bg-card overflow-hidden flex flex-col">
            <div className="p-4 border-b bg-muted/50 flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">{pedido.codigo}</p>
                <p className="text-xs text-muted-foreground">{new Date(pedido.created_at).toLocaleDateString('pt-BR')}</p>
              </div>
              <Badge className={statusColors[pedido.status] || 'bg-gray-100'}>
                {pedido.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>

            <div className="p-4 flex-1 space-y-3">
              <div className="text-sm">
                <p className="font-semibold">{pedido.nome_cliente}</p>
                <p className="text-muted-foreground">{pedido.telefone}</p>
                <p className="text-muted-foreground">{pedido.modo_entrega === 'retirada' ? 'Retirada no Terreiro' : 'Envio'}</p>
              </div>

              <div className="text-sm border-t pt-2">
                {pedido.pedido_itens?.map((item: any) => (
                  <div key={item.id} className="flex justify-between text-muted-foreground text-xs">
                    <span>{item.quantidade}x {item.nome_produto}</span>
                    <span>R$ {item.preco_unitario.toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold mt-2 text-base">
                  <span>Total:</span>
                  <span className="text-green-700">R$ {pedido.total.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t pt-3">
                <p className="text-xs font-semibold mb-2">Comprovante:</p>
                {comprovante ? (
                  isPdf ? (
                    <a href={comprovante.imagem_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                      <FileText className="h-4 w-4" /> Abrir PDF
                    </a>
                  ) : (
                    <a href={comprovante.imagem_url} target="_blank" rel="noopener noreferrer">
                      <img src={comprovante.imagem_url} alt="Comprovante" className="h-20 w-full object-cover rounded border" />
                    </a>
                  )
                ) : (
                  <div className="flex items-center gap-2 text-sm text-amber-600">
                    <Clock className="h-4 w-4" /> Aguardando envio
                  </div>
                )}
              </div>
            </div>

            {pedido.status === 'aguardando_pagamento' && comprovante && (
              <div className="p-4 border-t bg-muted/20 flex gap-2">
                <Button variant="destructive" className="flex-1" onClick={() => handleRecusar(pedido.id)} disabled={pending}>
                  <XCircle className="h-4 w-4 mr-2" /> Recusar
                </Button>
                <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleAprovar(pedido.id)} disabled={pending}>
                  <CheckCircle2 className="h-4 w-4 mr-2" /> Aprovar
                </Button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}