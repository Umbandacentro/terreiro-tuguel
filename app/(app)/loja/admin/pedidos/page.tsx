import { Metadata } from 'next'
import { listarPedidosAdmin } from '@/lib/actions/loja/pedidos_admin'
import { PedidosClient } from './pedidos-client'

export const metadata: Metadata = { title: 'Pedidos da Loja' }

export default async function PedidosAdminPage() {
  const pedidos = await listarPedidosAdmin()

  return (
    <div className="space-y-6">
      
      <PedidosClient pedidos={pedidos} />
    </div>
  )
}