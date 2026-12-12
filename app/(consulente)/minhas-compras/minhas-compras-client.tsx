'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Store, Package, ChevronRight, Clock, CheckCircle2, XCircle, ShoppingBag } from 'lucide-react'

export function MinhasComprasClient({ pedidos }: { pedidos: any[] }) {
  const statusConfig: Record<string, { label: string, color: string, icon: any }> = {
    aguardando_pagamento: { label: 'Aguardando Pagamento', color: 'bg-amber-100 text-amber-800', icon: Clock },
    pago: { label: 'Pagamento Aprovado', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
    cancelado: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: XCircle },
  }

  if (pedidos.length === 0) {
    return (
      <div className="text-center py-16 border rounded-xl bg-card">
        <Package className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-lg font-bold text-stone-800">Você ainda não fez nenhuma compra.</h2>
        <p className="text-muted-foreground mb-6">Explore nossa loja de artigos religiosos.</p>
        <Button asChild><Link href="/loja">Ir para a Loja</Link></Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {pedidos.map((pedido) => {
        const status = statusConfig[pedido.status] || { label: pedido.status, color: 'bg-gray-100 text-gray-800', icon: Package }
        const StatusIcon = status.icon

        return (
          <div key={pedido.id} className="border rounded-xl bg-card overflow-hidden">
            {/* Cabeçalho do Pedido */}
            <div className="bg-muted/30 p-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <p className="font-bold text-stone-800">Pedido {pedido.codigo}</p>
                <p className="text-xs text-muted-foreground">
                  Realizado em {new Date(pedido.created_at).toLocaleDateString('pt-BR')} • {pedido.nome_loja}
                </p>
              </div>
              <Badge className={`${status.color} flex items-center gap-1`}>
                <StatusIcon className="h-3 w-3" /> {status.label}
              </Badge>
            </div>

            {/* Itens do Pedido (Com Foto e Link) */}
            <div className="p-4 space-y-3">
              {pedido.pedido_itens?.map((item: any) => {
                // Se o produto ainda existir, criamos o link. Se não, deixamos sem link.
                const ItemWrapper = item.produto_id ? Link : 'div'
                const wrapperProps = item.produto_id ? { href: `/loja/produto/${item.produto_id}` } : {}

                return (
                  <div key={item.id} className="flex items-center justify-between gap-4">
                    
                    {/* Foto e Nome Clicáveis */}
                    <ItemWrapper {...wrapperProps as any} className="flex items-center gap-3 group flex-1">
                      <div className="h-14 w-14 shrink-0 rounded-md border bg-white overflow-hidden flex items-center justify-center">
                        {item.imagem_url ? (
                          <img 
                            src={item.imagem_url} 
                            alt={item.nome_produto} 
                            className="h-full w-full object-contain p-1 transition-transform group-hover:scale-110" 
                          />
                        ) : (
                          <ShoppingBag className="h-6 w-6 text-muted-foreground/30" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-stone-700 group-hover:text-orange-600 transition-colors line-clamp-2">
                          {item.quantidade}x {item.nome_produto}
                        </p>
                        {item.produto_id && (
                          <span className="text-[11px] text-muted-foreground group-hover:underline">
                            Ver produto
                          </span>
                        )}
                      </div>
                    </ItemWrapper>
                    
                    <span className="font-semibold text-sm whitespace-nowrap">
                      R$ {item.preco_unitario.toFixed(2)}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Rodapé do Pedido */}
            <div className="bg-muted/10 p-4 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-lg font-bold text-stone-800 w-full sm:w-auto text-center sm:text-left">
                Total: <span className="text-green-700">R$ {pedido.total.toFixed(2)}</span>
              </div>
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href={`/loja/pedido/${pedido.codigo}`}>
                  Ver Detalhes do Pedido <ChevronRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        )
      })}
    </div>
  )
}