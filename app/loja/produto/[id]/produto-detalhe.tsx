'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Store, MessageCircle, Minus, Plus, ShoppingBag, ShoppingCart, ZoomIn, X, Zap } from 'lucide-react'
import { useCart } from '@/lib/contexts/cart-context'

export function ProdutoDetalhe({ produto }: { produto: any }) {
  const router = useRouter()
  const { addItem, buyNow } = useCart()
  
  const imagens = produto.imagens_urls || []
  const [currentIndex, setCurrentIndex] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)
  const [quantidade, setQuantidade] = useState(1)
  
  const precoFinal = produto.preco_promocional || produto.preco
  const zapLink = produto.loja_configuracoes?.whatsapp_contato 
    ? `https://wa.me/55${produto.loja_configuracoes.whatsapp_contato.replace(/\D/g, '')}` 
    : null

  useEffect(() => {
    if (imagens.length <= 1 || pausado || isZoomed) return
    const interval = setInterval(() => setCurrentIndex((prev) => (prev + 1) % imagens.length), 3000)
    return () => clearInterval(interval)
  }, [imagens.length, pausado, isZoomed])

  const itemPayload = {
    produto_id: produto.id,
    nome: produto.nome,
    preco: produto.preco,
    preco_promocional: produto.preco_promocional,
    imagem_url: imagens?.[0] || '',
    terreiro_id: produto.terreiro_id,
    terreiro_nome: produto.loja_configuracoes?.nome_loja || 'Terreiro',
    estoque_max: produto.estoque
  }

  function handleAddCarrinho() {
    addItem(itemPayload, quantidade)
  }

  function handleComprarAgora() {
    buyNow(itemPayload, quantidade)
    router.push('/loja/checkout')
  }

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', alignItems: 'start' }}>
        
        {/* Galeria de Imagens */}
        <div style={{ width: '100%', maxWidth: '380px', margin: '0 auto' }}>
          <div 
            onClick={() => setIsZoomed(true)}
            style={{ position: 'relative', width: '100%', paddingTop: '100%', backgroundColor: '#ffffff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #D1D8CD', boxShadow: '0 4px 20px rgba(26,46,26,0.05)', cursor: 'zoom-in' }}
            onMouseEnter={() => setPausado(true)}
            onMouseLeave={() => setPausado(false)}
          >
            {imagens.length > 0 && (
              <img src={imagens[currentIndex]} alt={produto.nome} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transition: 'opacity 0.5s ease-in-out' }} />
            )}
            
            <div style={{ position: 'absolute', bottom: '12px', right: '12px', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: '50%', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>
              <ZoomIn size={20} color="#1F3D2C" />
            </div>
          </div>

          {imagens.length > 1 && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', overflowX: 'auto', paddingBottom: '4px' }} className="hide-scroll">
              {imagens.map((url: string, index: number) => (
                <button
                  key={index}
                  onClick={() => {
                    setCurrentIndex(index)
                    setPausado(true)
                    setTimeout(() => setPausado(false), 5000)
                  }}
                  style={{
                    width: '64px', height: '64px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0,
                    border: `2px solid ${currentIndex === index ? '#1F3D2C' : '#D1D8CD'}`,
                    cursor: 'pointer', padding: 0, backgroundColor: 'white',
                    transition: 'border 0.2s'
                  }}
                >
                  <img src={url} alt={`Foto ${index + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informações */}
        <div>
          <p style={{ fontSize: '12px', color: '#6B7B68', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '1px' }}>{produto.categorias_produto?.nome}</p>
          <h1 style={{ fontSize: '26px', fontWeight: 'bold', color: '#1A2E1A', margin: '0 0 12px 0', lineHeight: 1.2 }}>{produto.nome}</h1>
          
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '24px' }}>
            <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#1A2E1A' }}>R$ {precoFinal.toFixed(2)}</span>
            {produto.preco_promocional && (
              <span style={{ fontSize: '15px', color: '#9CAF88', textDecoration: 'line-through' }}>R$ {produto.preco.toFixed(2)}</span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
            
            {/* Linha 1: Quantidade + Comprar Direto */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #D1D8CD', borderRadius: '8px', height: '40px', backgroundColor: 'white' }}>
                <button onClick={() => setQuantidade(q => Math.max(1, q - 1))} style={{ padding: '0 10px', height: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#1A2E1A' }}><Minus size={14} /></button>
                <span style={{ width: '20px', textAlign: 'center', fontSize: '14px', fontWeight: 'bold', color: '#1A2E1A' }}>{quantidade}</span>
                <button onClick={() => setQuantidade(q => Math.min(produto.estoque, q + 1))} style={{ padding: '0 10px', height: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#1A2E1A' }}><Plus size={14} /></button>
              </div>

              <button 
                onClick={handleComprarAgora} 
                disabled={produto.estoque <= 0}
                style={{ 
                  flex: 1, height: '40px', padding: '0 12px', backgroundColor: '#ea580c', color: 'white', 
                  borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', border: 'none', 
                  cursor: produto.estoque <= 0 ? 'not-allowed' : 'pointer', opacity: produto.estoque <= 0 ? 0.5 : 1,
                  boxShadow: '0 4px 10px rgba(234, 88, 12, 0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                }}
              >
                <Zap size={16} /> Comprar Direto
              </button>
            </div>

            {/* Linha 2: Adicionar + WhatsApp lado a lado */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button 
                onClick={handleAddCarrinho} 
                disabled={produto.estoque <= 0}
                style={{ 
                  flex: 1, height: '40px', padding: '0 8px', backgroundColor: '#1F3D2C', color: 'white', 
                  borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', border: 'none', 
                  cursor: produto.estoque <= 0 ? 'not-allowed' : 'pointer', opacity: produto.estoque <= 0 ? 0.5 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'
                }}
              >
                {/* Ícone alterado para ShoppingCart */}
                <ShoppingCart size={16} /> Adicionar ao Carrinho
              </button>

              {zapLink && (
                <a href={zapLink} target="_blank" rel="noopener noreferrer" style={{ 
                  flex: 1, height: '40px', padding: '0 8px', borderRadius: '8px', 
                  color: 'white', border: 'none', backgroundColor: '#14532D', fontWeight: 'bold', 
                  fontSize: '13px', textDecoration: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'
                }}>
                  <MessageCircle size={16} /> WhatsApp
                </a>
              )}
            </div>

          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#4A5A47', paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid #D1D8CD' }}>
            <span><Store size={15} style={{ display: 'inline', marginRight: '6px', color: '#6B7B68' }}/> Vendido por: <strong style={{ color: '#1A2E1A' }}>{produto.loja_configuracoes?.nome_loja || 'Terreiro'}</strong></span>
            <span><ShoppingBag size={15} style={{ display: 'inline', marginRight: '6px', color: '#6B7B68' }}/> Estoque: {produto.estoque} un.</span>
          </div>

          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1A2E1A', marginBottom: '8px' }}>Descrição</h3>
            <p style={{ fontSize: '14px', color: '#4A5A47', lineHeight: '1.6', margin: 0 }}>{produto.descricao || 'Sem descrição.'}</p>
          </div>
        </div>
      </div>

      {/* Modal de Zoom */}
      {isZoomed && imagens.length > 0 && (
        <div 
          style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(4px)' }}
          onClick={() => setIsZoomed(false)}
        >
          <button onClick={() => setIsZoomed(false)} style={{ position: 'absolute', top: '20px', right: '20px', backgroundColor: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', padding: '10px', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={24} />
          </button>
          <img src={imagens[currentIndex]} alt={produto.nome} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', backgroundColor: 'white', borderRadius: '8px', animation: 'zoomIn 0.2s ease-out' }} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <style>{`
        @keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}</style>
    </>
  )
}