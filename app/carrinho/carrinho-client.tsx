'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/lib/contexts/cart-context'
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react'

export function CarrinhoClient() {
  const { items, removeItem, updateQuantity, totalPrice, isMounted, clearCart } = useCart()
  const [debug, setDebug] = useState(false)

  // Evita erro de hidratação
  if (!isMounted) return <div style={{ padding: '40px', textAlign: 'center' }}>Carregando carrinho...</div>

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <ShoppingBag size={48} color="#cbd5e1" style={{ marginBottom: '16px' }} />
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>Seu carrinho está vazio</h1>
        <p style={{ color: '#64748b', marginBottom: '24px' }}>Adicione alguns artigos para continuar.</p>
        <Link href="/loja" style={{ padding: '10px 20px', backgroundColor: '#0f172a', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
          Voltar para a Loja
        </Link>
        
        {/* Botão de debug para forçar limpeza caso esteja travado */}
        <button onClick={() => { clearCart(); window.location.reload(); }} style={{ marginTop: '20px', background: 'none', border: 'none', color: '#ef4444', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}>
          Limpar cache do carrinho
        </button>
      </div>
    )
  }

  // Agrupar itens por Terreiro
  const itensPorTerreiro = items.reduce((acc, item) => {
    const tId = item.terreiro_id || 'desconhecido'
    if (!acc[tId]) {
      acc[tId] = {
        nome: item.terreiro_nome || 'Loja do Terreiro',
        items: [],
        total: 0
      }
    }
    acc[tId].items.push(item)
    acc[tId].total += (item.preco_promocional || item.preco) * item.quantidade
    return acc
  }, {} as Record<string, { nome: string, items: typeof items, total: number }>)

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>Meu Carrinho</h1>
        <button onClick={clearCart} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Trash2 size={14} /> Limpar Tudo
        </button>
      </div>

      {Object.entries(itensPorTerreiro).map(([terreiroId, group]) => (
        <div key={terreiroId} style={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
          
          <div style={{ backgroundColor: '#f8fafc', padding: '12px 16px', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold', fontSize: '14px', color: '#475569' }}>
            Vendido por: {group.nome}
          </div>

          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {group.items.map((item) => {
              const precoUnitario = item.preco_promocional || item.preco
              return (
                <div key={item.produto_id} style={{ display: 'flex', gap: '16px', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '8px', backgroundColor: '#f8fafc', overflow: 'hidden', flexShrink: 0 }}>
                    {item.imagem_url && <img src={item.imagem_url} alt={item.nome} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.nome}</p>
                    <p style={{ fontSize: '14px', color: '#15803d', fontWeight: 'bold', margin: '4px 0 0 0' }}>R$ {precoUnitario.toFixed(2)}</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '6px', height: '32px' }}>
                    <button onClick={() => updateQuantity(item.produto_id, item.quantidade - 1)} style={{ padding: '0 8px', height: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Minus size={12} /></button>
                    <span style={{ width: '20px', textAlign: 'center', fontSize: '13px', fontWeight: 'bold', color: '#0f172a' }}>{item.quantidade}</span>
                    <button onClick={() => updateQuantity(item.produto_id, item.quantidade + 1)} style={{ padding: '0 8px', height: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><Plus size={12} /></button>
                  </div>

                  <button onClick={() => removeItem(item.produto_id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '8px' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              )
            })}
          </div>
          
          <div style={{ backgroundColor: '#f8fafc', padding: '12px 16px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', color: '#64748b' }}>Subtotal deste terreiro:</span>
            <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b' }}>R$ {group.total.toFixed(2)}</span>
          </div>
        </div>
      ))}

      <div style={{ backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', marginTop: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '16px', color: '#475569', fontWeight: 'bold' }}>Total Geral:</span>
          <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#15803d' }}>R$ {totalPrice.toFixed(2)}</span>
        </div>
        <button style={{ width: '100%', height: '44px', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
          Finalizar Compra
        </button>
      </div>
    </div>
  )
}