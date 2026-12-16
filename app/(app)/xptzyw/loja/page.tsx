import { Metadata } from 'next'
import { listarProdutosGlobais, listarCategoriasGlobais } from '@/lib/actions/loja/global'
import { ProdutosClient } from '@/app/(app)/loja/admin/produtos/produtos-client'
import { CategoriasGlobaisSection } from './categorias-globais-section'

export const metadata: Metadata = { title: 'Loja Global (Super Admin)' }

export default async function LojaGlobalPage() {
  const [produtos, categorias] = await Promise.all([
    listarProdutosGlobais(),
    listarCategoriasGlobais(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Loja Global</h1>
        <p className="text-sm text-muted-foreground">
          Produtos globais aparecem automaticamente na vitrine de todos os terreiros.
          Cada terreiro também pode cadastrar os próprios produtos.
        </p>
      </div>

      <CategoriasGlobaisSection categorias={categorias} />

      <div>
        <h2 className="text-sm font-semibold uppercase text-muted-foreground mb-3">
          Produtos Globais
        </h2>
        <ProdutosClient produtos={produtos} categorias={categorias} scope="global" />
      </div>
    </div>
  )
}