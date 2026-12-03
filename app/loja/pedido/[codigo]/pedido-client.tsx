'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { enviarComprovante } from '@/lib/actions/loja/pedidos'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { Copy, CheckCircle2, Clock, Upload, Store, ChevronLeft, MessageCircle, FileText } from 'lucide-react'

export function PedidoClient({ pedido, comprovanteInicial }: { pedido: any, comprovanteInicial: any }) {
  const [pending, startTransition] = useTransition()
  const [comprovante, setComprovante] = useState(comprovanteInicial)
  const [copiado, setCopiado] = useState(false)

  function copiarPix() {
    navigator.clipboard.writeText(pedido.pix_chave_snapshot)
    setCopiado(true)
    toast.success('Chave PIX copiada!')
    setTimeout(() => setCopiado(false), 2000)
  }

  function handleUpload(formData: FormData) {
    formData.append('pedido_id', pedido.id)
    
    startTransition(async () => {
      const res = await enviarComprovante(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success('Comprovante enviado! Aguarde a confirmação do terreiro.')
      window.location.reload()
    })
  }

  // Link do WhatsApp codificado corretamente
  const whatsappNumeros = pedido.loja_configuracoes?.whatsapp_contato?.replace(/\D/g, '')
  const mensagem = `Olá! Acabei de fazer o pedido ${pedido.codigo} no valor de R$ ${pedido.total.toFixed(2)}. Segue o comprovante do PIX:`
  const zapLink = whatsappNumeros 
    ? `https://wa.me/55${whatsappNumeros}?text=${encodeURIComponent(mensagem)}`
    : null

  const isPdf = comprovante?.imagem_url?.toLowerCase().endsWith('.pdf')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <Link href="/loja" style={{ display: 'flex', alignItems: 'center', color: '#64748b', fontSize: '14px', textDecoration: 'none', fontWeight: 600, width: 'fit-content' }}>
        <ChevronLeft size={16} /> Voltar para a Loja
      </Link>

      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #D1D8CD', textAlign: 'center' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1F3D2C', margin: '0 0 8px 0' }}>
          Pedido {pedido.codigo}
        </h1>
        <p style={{ color: '#64748b', margin: 0, fontSize: '14px' }}>
          Vendido por: <strong>{pedido.loja_configuracoes?.nome_loja}</strong>
        </p>
      </div>

      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #D1D8CD' }}>
        
        {comprovante ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Clock size={48} color="#d97706" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b' }}>Comprovante em Análise</h2>
            <p style={{ color: '#64748b' }}>Recebemos o seu comprovante! O terreiro irá validar e você receberá uma notificação.</p>
            
            {isPdf ? (
              <div style={{ marginTop: '16px', padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', backgroundColor: '#f8fafc' }}>
                <FileText size={40} color="#dc2626" style={{ marginBottom: '8px' }} />
                <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#475569' }}>Comprovante em PDF anexado</p>
                <a href={comprovante.imagem_url} target="_blank" rel="noopener noreferrer" style={{ padding: '8px 16px', backgroundColor: '#1F3D2C', color: 'white', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>
                  Abrir PDF
                </a>
              </div>
            ) : (
              <img src={comprovante.imagem_url} alt="Comprovante" style={{ maxWidth: '200px', borderRadius: '8px', marginTop: '16px', border: '1px solid #e2e8f0' }} />
            )}
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1F3D2C', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Store size={20} /> Pagamento via PIX
            </h2>
            <p style={{ fontSize: '14px', color: '#475569', marginBottom: '16px' }}>
              Para confirmar o seu pedido, faça um PIX no valor de <strong>R$ {pedido.total.toFixed(2)}</strong> para a chave abaixo:
            </p>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
              <Input readOnly value={pedido.pix_chave_snapshot} style={{ backgroundColor: '#f8fafc', fontWeight: 'bold' }} />
              <Button type="button" onClick={copiarPix} style={{ backgroundColor: '#1F3D2C' }}>
                {copiado ? <CheckCircle2 size={18} /> : <Copy size={18} />}
              </Button>
            </div>

            <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1F3D2C', marginBottom: '8px' }}>Já pagou? Envie o comprovante:</h3>
              
              {zapLink && (
                <a 
                  href={zapLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ 
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    width: '100%', height: '44px', backgroundColor: '#25D366', color: 'white', 
                    borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', textDecoration: 'none',
                    marginBottom: '16px'
                  }}
                >
                  <MessageCircle size={20} /> Enviar Comprovante pelo WhatsApp
                </a>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }}></div>
                <span style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase' }}>ou anexe aqui no app</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }}></div>
              </div>

              <form action={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Input type="file" name="comprovante" accept="image/*,application/pdf" required style={{ padding: '8px' }} />
                <Button type="submit" disabled={pending} style={{ backgroundColor: '#d97706', color: 'white' }}>
                  <Upload size={18} style={{ marginRight: '8px' }} /> 
                  {pending ? 'Enviando...' : 'Enviar Comprovante pelo App'}
                </Button>
              </form>
            </div>
          </>
        )}
      </div>

      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #D1D8CD' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1F3D2C', marginBottom: '16px' }}>Resumo do Pedido</h2>
        {pedido.pedido_itens?.map((item: any) => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
            <span>{item.quantidade}x {item.nome_produto}</span>
            <span style={{ fontWeight: 'bold' }}>R$ {item.preco_unitario.toFixed(2)}</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '16px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px' }}>
          <span>Total:</span>
          <span style={{ color: '#1F3D2C' }}>R$ {pedido.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}