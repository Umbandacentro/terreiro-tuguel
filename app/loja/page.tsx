import { Metadata } from 'next'
import { listarProdutosVitrine, listarCategoriasVitrine } from '@/lib/actions/loja/vitrine'
import { VitrineClient } from './vitrine-client'

export const metadata: Metadata = { 
  title: 'Loja | Terreiro App',
  description: 'Artigos religiosos, velas, ervas e fundamentos.'
}

export default async function LojaPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string }>
}) {
  const params = await searchParams;
  const categoria = params.categoria
  const busca = params.q

  const [produtos, categorias] = await Promise.all([
    listarProdutosVitrine(categoria, busca),
    listarCategoriasVitrine()
  ])

  // Aqui está o container com padding e largura máxima que estava faltando!
  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <VitrineClient produtos={produtos} categorias={categorias} />
    </div>
  )
}