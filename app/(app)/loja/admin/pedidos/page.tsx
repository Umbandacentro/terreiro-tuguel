import { Metadata } from 'next'
import { listarPedidosAdmin } from '@/lib/actions/loja/pedidos_admin'
import { PedidosClient } from './pedidos-client'

export const metadata: Metadata = { title: 'Pedidos da Loja' }

export default async function PedidosAdminPage() {
  const pedidos = await listarPedidosAdmin()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pedidos Recebidos</h1>
        <p className="text-sm text-muted-foreground">
          Aprove os comprovantes PIX e prepare os pedidos para retirada/envio.
        </p>
      </div>
      <PedidosClient pedidos={pedidos} />
    </div>
  )
}