import { Metadata } from 'next'
import { listarMeusPedidos } from '@/lib/actions/loja/meus_pedidos'
import { MinhasComprasClient } from './minhas-compras-client'

export const metadata: Metadata = { title: 'Minhas Compras' }

export default async function MinhasComprasPage() {
  const pedidos = await listarMeusPedidos()

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold">Minhas Compras</h1>
        <p className="text-sm text-muted-foreground">
          Acompanhe o status dos seus pedidos e pagamentos.
        </p>
      </div>
      <MinhasComprasClient pedidos={pedidos} />
    </div>
  )
}