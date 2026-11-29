import { Metadata } from 'next'
import { buscarConfiguracoesLoja } from '@/lib/actions/loja/configuracoes'
import { ConfiguracoesClient } from './configuracoes-client'

export const metadata: Metadata = { title: 'Configurações da Loja' }

export default async function ConfiguracoesPage() {
  const config = await buscarConfiguracoesLoja()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Configurações da Loja</h1>
        <p className="text-sm text-muted-foreground">
          Defina os dados de pagamento, contato e funcionamento da vitrine.
        </p>
      </div>
      <ConfiguracoesClient initialData={config} />
    </div>
  )
}