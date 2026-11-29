'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ShoppingCart, Search } from 'lucide-react'
import { useCart } from '@/lib/contexts/cart-context'

export function LojaHeader() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { totalItems, isMounted } = useCart()
  const [busca, setBusca] = useState(searchParams.get('q') || '')

  function handleBuscar(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams(searchParams.toString())
    if (busca) params.set('q', busca)
    else params.delete('q')
    router.push(`/loja?${params.toString()}`)
  }

  return (
    <header style={{ backgroundColor: '#1F3D2C', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 4px 15px rgba(0,0,0,0.15)' }}>
      <style>{`
        .search-input::placeholder {
          font-weight: 700;
          color: #6B7B68;
        }
      `}</style>
      
      {/* Altura reduzida de 64px para 56px para ganhar espaço */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', gap: '16px' }}>
        
        <Link href="/loja" style={{ fontWeight: 'bold', fontSize: '18px', color: '#ffffff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <div style={{ width: '26px', height: '26px', backgroundColor: '#ffffff', color: '#1F3D2C', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>T</div>
          <span className="hidden sm:block">Loja</span>
        </Link>
        
        <form onSubmit={handleBuscar} style={{ flex: 1, maxWidth: '600px', position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search style={{ position: 'absolute', left: '12px', color: '#1F3D2C', width: '20px', height: '20px' }} />
          <input 
            type="text"
            className="search-input"
            placeholder="Buscar velas, guias, ervas..." 
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            style={{ width: '100%', height: '38px', paddingLeft: '40px', paddingRight: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#ffffff', fontSize: '16px', fontWeight: 'bold', outline: 'none', color: '#1F3D2C' }}
          />
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexShrink: 0 }}>
          <Link href="/inicio" style={{ fontSize: '13px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none', fontWeight: 600 }}>
            <ArrowLeft size={16} /> <span className="hidden md:block">Voltar</span>
          </Link>
          
          {/* Carrinho em Amarelo Ouro */}
          <Link href="/carrinho" style={{ color: '#FBBF24', position: 'relative' }}>
            <ShoppingCart size={26} strokeWidth={2.5} />
            {isMounted && totalItems > 0 && (
              <span style={{ position: 'absolute', top: '-6px', right: '-8px', backgroundColor: '#ffffff', color: '#1F3D2C', fontSize: '11px', fontWeight: 'bold', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', border: '2px solid #1F3D2C' }}>
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}