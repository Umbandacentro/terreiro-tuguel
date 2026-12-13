import { Metadata } from 'next'
import { buscarConfiguracoesLoja } from '@/lib/actions/loja/configuracoes'
import { ConfiguracoesClient } from './configuracoes-client'

export const metadata: Metadata = { title: 'Configurações da Loja' }

export default async function ConfiguracoesPage() {
  const config = await buscarConfiguracoesLoja()

  return (
    <div className="space-y-6">
      
      <ConfiguracoesClient initialData={config} />
    </div>
  )
}