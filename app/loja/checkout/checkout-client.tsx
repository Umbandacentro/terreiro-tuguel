'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useCart } from '@/lib/contexts/cart-context'
import { processarCheckout } from '@/lib/actions/loja/checkout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Store, Truck, ShieldCheck, ChevronLeft, ShoppingBag } from 'lucide-react'

export function CheckoutClient({ userEmail, userTelefone }: { userEmail: string, userTelefone: string }) {
  const router = useRouter()
  const { items, totalPrice, clearCart, isMounted } = useCart()
  const [pending, startTransition] = useTransition()
  const [modoEntrega, setModoEntrega] = useState('retirada')

  if (!isMounted) return null

  // Se o carrinho estiver vazio, mostra um aviso amigável em vez de forçar redirecionamento
  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <ShoppingBag size={48} color="#cbd5e1" style={{ marginBottom: '16px' }} />
        <h1 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>Seu carrinho está vazio</h1>
        <p style={{ color: '#64748b', marginBottom: '24px' }}>Adicione itens antes de finalizar a compra.</p>
        <Link href="/loja" style={{ padding: '10px 20px', backgroundColor: '#0f172a', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
          Voltar para a Loja
        </Link>
      </div>
    )
  }

  function handleSubmit(formData: FormData) {
    formData.append('carrinho', JSON.stringify(items))
    
    startTransition(async () => {
      const res = await processarCheckout(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      
      // A ordem aqui importa: primeiro redireciona, depois limpa o carrinho (ou limpa e redireciona na mesma função)
      toast.success('Pedido gerado com sucesso!')
      router.push(`/loja/pedido/${res.pedidoCodigo}`)
      
      // Limpa o carrinho um pouco depois para não conflitar com a renderização da nova página
      setTimeout(() => clearCart(), 500)
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      <Link href="/loja/carrinho" style={{ display: 'flex', alignItems: 'center', color: '#64748b', fontSize: '14px', textDecoration: 'none', fontWeight: 600, width: 'fit-content' }}>
        <ChevronLeft size={16} /> Voltar ao Carrinho
      </Link>

      <form action={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', alignItems: 'start' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #D1D8CD' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1F3D2C', marginBottom: '16px' }}>Seus Dados</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div><Label>Nome Completo</Label><Input name="nome_cliente" required /></div>
              
              <div>
                <Label>E-mail para Contato</Label>
                <Input name="email" type="email" defaultValue={userEmail} required />
                <span style={{ fontSize: '11px', color: '#64748b' }}>Você pode alterar caso queira receber em outro e-mail.</span>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div><Label>Telefone/WhatsApp</Label><Input name="telefone" defaultValue={userTelefone} required /></div>
                <div><Label>CPF (opcional)</Label><Input name="cpf" /></div>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #D1D8CD' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1F3D2C', marginBottom: '16px' }}>Entrega</h2>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="radio" name="modo_entrega" value="retirada" checked={modoEntrega === 'retirada'} onChange={() => setModoEntrega('retirada')} />
                <Store size={18} /> Retirar no Terreiro
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="radio" name="modo_entrega" value="envio" checked={modoEntrega === 'envio'} onChange={() => setModoEntrega('envio')} />
                <Truck size={18} /> Envio (combinar)
              </label>
            </div>
            {modoEntrega === 'envio' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div><Label>CEP</Label><Input name="endereco_cep" required /></div>
                <div><Label>Rua / Logradouro</Label><Input name="endereco_logradouro" required /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div><Label>Número</Label><Input name="endereco_numero" required /></div>
                  <div><Label>Complemento</Label><Input name="endereco_complemento" /></div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div><Label>Bairro</Label><Input name="endereco_bairro" required /></div>
                  <div><Label>Cidade / UF</Label><Input name="endereco_cidade" required /></div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #D1D8CD', position: 'sticky', top: '80px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1F3D2C', marginBottom: '16px' }}>Resumo do Pedido</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
            {items.map(item => (
              <div key={item.produto_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span>{item.quantidade}x {item.nome}</span>
                <span style={{ fontWeight: 'bold' }}>R$ {((item.preco_promocional || item.preco) * item.quantidade).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 'bold', color: '#64748b' }}>Total:</span>
            <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#1F3D2C' }}>R$ {totalPrice.toFixed(2)}</span>
          </div>
          <Button type="submit" disabled={pending} style={{ width: '100%', height: '48px', backgroundColor: '#1F3D2C', color: 'white', fontSize: '16px' }}>
            <ShieldCheck size={18} style={{ marginRight: '8px' }} /> 
            {pending ? 'Gerando Pedido...' : 'Ir para o Pagamento'}
          </Button>
        </div>
      </form>
    </div>
  )
}