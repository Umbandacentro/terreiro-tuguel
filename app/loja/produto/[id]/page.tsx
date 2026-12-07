import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { buscarProdutoPorId } from '@/lib/actions/loja/vitrine'
import { ProdutoDetalhe } from './produto-detalhe'

export default async function ProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await params;
  const produto = await buscarProdutoPorId(p.id)

  if (!produto) notFound()

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '16px' }}>
      <Link href="/loja" style={{ display: 'inline-flex', alignItems: 'center', fontSize: '13px', color: '#64748b', textDecoration: 'none', marginBottom: '16px' }}>
        <ChevronLeft size={16} /> Voltar para a Loja
      </Link>
      
      <ProdutoDetalhe produto={produto} />
    </div>
  )
}