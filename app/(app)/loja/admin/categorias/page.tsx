import { Metadata } from 'next'
import { listarCategoriasComContagem } from '@/lib/actions/loja/categorias'
import { CategoriasClient } from './categorias-client'

export const metadata: Metadata = { title: 'Categorias da Loja' }

export default async function CategoriasPage() {
  const categorias = await listarCategoriasComContagem()
  return (
    <div className="space-y-6">
      
      <CategoriasClient categorias={categorias} />
    </div>
  )
}