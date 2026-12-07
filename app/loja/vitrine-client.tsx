'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ShoppingBag, SlidersHorizontal, X } from 'lucide-react'

type Produto = any
type Categoria = { id: string; nome: string; slug: string }

export function VitrineClient({ produtos, categorias }: { produtos: Produto[], categorias: Categoria[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const categoriaAtual = searchParams.get('categoria')
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    setIsSidebarOpen(false)
  }, [categoriaAtual])

  const handleCategoria = (slug?: string) => {
    if (slug) router.push(`/loja?categoria=${slug}`)
    else router.push('/loja')
  }

  return (
    // Padding reduzido no topo (de 24px para 16px) para colar no header
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 16px' }}>
      
      {/* Botão Mobile */}
      <div className="md:hidden" style={{ marginBottom: '12px' }}>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#ffffff', border: '1px solid #D1D8CD', padding: '10px 16px', borderRadius: '8px', width: '100%', fontWeight: 600, color: '#1A2E1A' }}
        >
          <SlidersHorizontal size={18} /> Filtrar por Categoria
        </button>
      </div>

      {/* Gap reduzido de 24px para 16px para compactar */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        
        {/* SIDEBAR (Desktop) */}
        <aside className="hidden md:block" style={{ width: '220px', flexShrink: 0 }}>
          <div style={{ backgroundColor: '#E8F0EA', borderRadius: '8px', border: '1px solid #D1D8CD', overflow: 'hidden' }}>
            <div style={{ padding: '10px 12px', borderBottom: '1px solid #D1D8CD' }}>
              <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 'bold', color: '#1A2E1A', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Categorias</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <button 
                onClick={() => handleCategoria()}
                style={{ padding: '8px 12px', textAlign: 'left', border: 'none', background: !categoriaAtual ? '#CDE0D2' : 'transparent', color: '#1A2E1A', fontWeight: !categoriaAtual ? 'bold' : 'normal', borderBottom: '1px solid #D1D8CD', cursor: 'pointer', fontSize: '13px' }}
              >
                Todas as Categorias
              </button>
              {categorias.map(c => (
                <button 
                  key={c.id}
                  onClick={() => handleCategoria(c.slug)}
                  style={{ padding: '8px 12px', textAlign: 'left', border: 'none', background: categoriaAtual === c.slug ? '#CDE0D2' : 'transparent', color: '#1A2E1A', fontWeight: categoriaAtual === c.slug ? 'bold' : 'normal', borderBottom: '1px solid #D1D8CD', cursor: 'pointer', fontSize: '13px' }}
                >
                  {c.nome}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* SIDEBAR (Mobile) */}
        {isSidebarOpen && (
          <div className="md:hidden" style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setIsSidebarOpen(false)} />
            
            <div style={{ position: 'relative', width: '80%', maxWidth: '280px', backgroundColor: '#E8F0EA', height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '4px 0 15px rgba(0,0,0,0.1)' }}>
              <div style={{ padding: '12px', borderBottom: '1px solid #D1D8CD', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', color: '#1A2E1A' }}>Categorias</h3>
                <button onClick={() => setIsSidebarOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1A2E1A' }}><X size={20} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                <button 
                  onClick={() => handleCategoria()}
                  style={{ padding: '12px', textAlign: 'left', border: 'none', background: !categoriaAtual ? '#CDE0D2' : 'transparent', color: '#1A2E1A', fontWeight: !categoriaAtual ? 'bold' : 'normal', borderBottom: '1px solid #D1D8CD', cursor: 'pointer', fontSize: '14px' }}
                >
                  Todas as Categorias
                </button>
                {categorias.map(c => (
                  <button 
                    key={c.id}
                    onClick={() => handleCategoria(c.slug)}
                    style={{ padding: '12px', textAlign: 'left', border: 'none', background: categoriaAtual === c.slug ? '#CDE0D2' : 'transparent', color: '#1A2E1A', fontWeight: categoriaAtual === c.slug ? 'bold' : 'normal', borderBottom: '1px solid #D1D8CD', cursor: 'pointer', fontSize: '14px' }}
                  >
                    {c.nome}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* GRID DE PRODUTOS */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
            {produtos.map((p) => (
              <Link 
                href={`/loja/produto/${p.id}`} 
                key={p.id} 
                style={{ 
                  display: 'flex', flexDirection: 'column', backgroundColor: 'white', 
                  borderRadius: '12px', overflow: 'hidden', textDecoration: 'none', 
                  border: '1px solid #D1D8CD', boxShadow: '0 4px 12px rgba(26,46,26,0.05)',
                  transition: 'transform 0.2s, boxShadow 0.2s' 
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(26,46,26,0.15)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(26,46,26,0.05)'; }}
              >
                <div style={{ position: 'relative', width: '100%', paddingTop: '100%', backgroundColor: '#ffffff' }}>
                  {p.imagens_urls?.[0] ? (
                    <img src={p.imagens_urls[0]} alt={p.nome} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', padding: '6px' }} />
                  ) : (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D1D8CD' }}><ShoppingBag size={24} /></div>
                  )}
                </div>
                
                <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', flex: 1, borderTop: '1px solid #F4F6F2' }}>
                  <p style={{ fontSize: '10px', color: '#6B7B68', fontWeight: 'bold', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{p.categorias_produto?.nome}</p>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#1A2E1A', margin: 0, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.nome}</h3>
                  <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#1A2E1A' }}>R$ {p.preco.toFixed(2)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}