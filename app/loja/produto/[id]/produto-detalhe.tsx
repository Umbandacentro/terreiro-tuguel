'use client'

import { useState, useEffect } from 'react'
import { Store, MessageCircle, Minus, Plus, ShoppingBag, ZoomIn, X } from 'lucide-react'
import { useCart } from '@/lib/contexts/cart-context'

export function ProdutoDetalhe({ produto }: { produto: any }) {
  const { addItem } = useCart()
  
  const imagens = produto.imagens_urls || []
  const [currentIndex, setCurrentIndex] = useState(0)
  const [pausado, setPausado] = useState(false)
  
  // Estado para controlar a tela cheia (Zoom)
  const [isZoomed, setIsZoomed] = useState(false)
  
  const [quantidade, setQuantidade] = useState(1)
  const precoFinal = produto.preco_promocional || produto.preco
  const zapLink = produto.loja_configuracoes?.whatsapp_contato 
    ? `https://wa.me/55${produto.loja_configuracoes.whatsapp_contato.replace(/\D/g, '')}` 
    : null

  // Lógica do Carrossel Automático
  useEffect(() => {
    if (imagens.length <= 1 || pausado || isZoomed) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % imagens.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [imagens.length, pausado, isZoomed])

  function handleAddCarrinho() {
    addItem({
      produto_id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      preco_promocional: produto.preco_promocional,
      imagem_url: imagens?.[0] || '',
      terreiro_id: produto.terreiro_id,
      terreiro_nome: produto.loja_configuracoes?.nome_loja || 'Terreiro',
      estoque_max: produto.estoque
    }, quantidade)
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
              <img 
                src={imagens[currentIndex]} 
                alt={produto.nome} 
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transition: 'opacity 0.5s ease-in-out' }} 
              />
            )}
            
            {/* Ícone de Lupa indicando que pode clicar */}
            <div style={{ position: 'absolute', bottom: '12px', right: '12px', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: '50%', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>
              <ZoomIn size={20} color="#1F3D2C" />
            </div>
          </div>

          {/* Miniaturas */}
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

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #D1D8CD', borderRadius: '8px', height: '40px', backgroundColor: 'white' }}>
              <button onClick={() => setQuantidade(q => Math.max(1, q - 1))} style={{ padding: '0 12px', height: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#1A2E1A' }}><Minus size={16} /></button>
              <span style={{ width: '24px', textAlign: 'center', fontSize: '15px', fontWeight: 'bold', color: '#1A2E1A' }}>{quantidade}</span>
              <button onClick={() => setQuantidade(q => Math.min(produto.estoque, q + 1))} style={{ padding: '0 12px', height: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#1A2E1A' }}><Plus size={16} /></button>
            </div>

            {/* Botão Verde Escuro */}
            <button 
              onClick={handleAddCarrinho} 
              disabled={produto.estoque <= 0}
              style={{ 
                height: '40px', padding: '0 24px', backgroundColor: '#1F3D2C', color: 'white', 
                borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', border: 'none', 
                cursor: produto.estoque <= 0 ? 'not-allowed' : 'pointer', opacity: produto.estoque <= 0 ? 0.5 : 1,
                boxShadow: '0 4px 10px rgba(31, 61, 44, 0.3)',
                display: 'flex', alignItems: 'center', gap: '8px', transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => { if(produto.estoque > 0) e.currentTarget.style.backgroundColor = '#152b1e'; }}
              onMouseLeave={(e) => { if(produto.estoque > 0) e.currentTarget.style.backgroundColor = '#1F3D2C'; }}
            >
              <ShoppingBag size={18} /> Adicionar
            </button>

            {/* Botão WhatsApp */}
            {zapLink && (
              <a href={zapLink} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', height: '40px', padding: '0 20px', borderRadius: '8px', color: 'white', border: 'none', backgroundColor: '#14532D', fontWeight: 'bold', fontSize: '15px', textDecoration: 'none', transition: 'background-color 0.2s' }}
                 onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#166534'}
                 onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#14532D'}
              >
                <MessageCircle size={18} /> WhatsApp
              </a>
            )}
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

      {/* ================= MODAL DE ZOOM (LIGHTBOX) ================= */}
      {isZoomed && imagens.length > 0 && (
        <div 
          style={{ 
            position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.85)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
            backdropFilter: 'blur(4px)' // Dá um leve desfoque no fundo
          }}
          onClick={() => setIsZoomed(false)}
        >
          {/* Botão de Fechar */}
          <button 
            onClick={() => setIsZoomed(false)}
            style={{ position: 'absolute', top: '20px', right: '20px', backgroundColor: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', padding: '10px', cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={24} />
          </button>

          {/* Imagem Ampliada */}
          <img 
            src={imagens[currentIndex]} 
            alt={produto.nome} 
            style={{ 
              maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', 
              backgroundColor: 'white', borderRadius: '8px', 
              // Efeito de transição ao abrir
              animation: 'zoomIn 0.2s ease-out'
            }} 
            onClick={(e) => e.stopPropagation()} // Impede que o clique na imagem feche o modal
          />
        </div>
      )}

      {/* Animação CSS para o Modal */}
      <style>{`
        @keyframes zoomIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </>
  )
}