import { Metadata } from 'next'
import { listarProdutosAdmin, listarCategoriasAtivas } from '@/lib/actions/loja/produtos'
import { ProdutosClient } from './produtos-client'

export const metadata: Metadata = { title: 'Produtos da Loja' }

export default async function ProdutosPage() {
  const [produtos, categorias] = await Promise.all([
    listarProdutosAdmin(),
    listarCategoriasAtivas()
  ])

  return (
    <div className="space-y-6">
      
      <ProdutosClient produtos={produtos} categorias={categorias} />
    </div>
  )
}