import { createAdminClient } from '@/lib/supabase/admin'
import { PedidoClient } from './pedido-client'
import { notFound } from 'next/navigation'

export default async function PedidoPage({ params }: { params: Promise<{ codigo: string }> }) {
  const p = await params
  const adminClient = createAdminClient()

  // Busca o pedido e os itens
  const { data: pedidoBase } = await adminClient
    .from('pedidos')
    .select(`
      *,
      pedido_itens ( * )
    `)
    .eq('codigo', p.codigo)
    .maybeSingle()

  if (!pedidoBase) notFound()

  // Busca as configurações da loja
  const { data: loja } = await adminClient
    .from('loja_configuracoes')
    .select('nome_loja, whatsapp_contato')
    .eq('terreiro_id', pedidoBase.terreiro_id)
    .maybeSingle()

  const pedido = {
    ...pedidoBase,
    loja_configuracoes: loja || { nome_loja: 'Terreiro', whatsapp_contato: '' }
  }

  // Busca o comprovante (se existir)
  const { data: comprovante } = await adminClient
    .from('comprovantes_pix')
    .select('*')
    .eq('pedido_id', pedido.id)
    .order('enviado_em', { ascending: false })
    .limit(1)
    .maybeSingle()

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px 16px' }}>
      <PedidoClient pedido={pedido} comprovanteInicial={comprovante} />
    </div>
  )
}