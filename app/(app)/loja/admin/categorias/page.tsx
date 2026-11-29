import { Metadata } from 'next'
import { listarCategoriasComContagem } from '@/lib/actions/loja/categorias'
import { CategoriasClient } from './categorias-client'

export const metadata: Metadata = { title: 'Categorias da Loja' }

export default async function CategoriasPage() {
  const categorias = await listarCategoriasComContagem()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Categorias da Loja</h1>
        <p className="text-sm text-muted-foreground">
          Organize os produtos da vitrine. As categorias são globais e compartilhadas entre todos os terreiros.
        </p>
      </div>
      <CategoriasClient categorias={categorias} />
    </div>
  )
}