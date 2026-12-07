import { Suspense } from 'react'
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

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px 16px 16px' }}>
      {/* Adicionado Suspense para não quebrar o build estático */}
      <Suspense fallback={
        <div style={{ textAlign: 'center', padding: '50px', color: '#6B7B68' }}>
          Carregando produtos...
        </div>
      }>
        <VitrineClient produtos={produtos} categorias={categorias} />
      </Suspense>
    </div>
  )
}