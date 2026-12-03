'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

async function requireAdmin() {
  const userClient = await createClient()
  const { data: { user } } = await userClient.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { data: membro } = await userClient
    .from('membros')
    .select('id, terreiro_id, is_admin, ativo')
    .eq('user_id', user.id)
    .eq('is_admin', true)
    .eq('ativo', true)
    .maybeSingle()

  if (!membro) throw new Error('Acesso negado')

  return { userClient, adminClient: createAdminClient(), membro }
}

export async function listarPedidosAdmin() {
  const { userClient, membro } = await requireAdmin()

  const { data, error } = await userClient
    .from('pedidos')
    .select(`
      *,
      pedido_itens ( * ),
      comprovantes_pix ( * )
    `)
    .eq('terreiro_id', membro.terreiro_id)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function aprovarPedido(pedidoId: string) {
  const { adminClient, membro } = await requireAdmin()

  const { data: pedido } = await adminClient
    .from('pedidos')
    .select('*, pedido_itens(produto_id, quantidade)')
    .eq('id', pedidoId)
    .eq('terreiro_id', membro.terreiro_id)
    .single()

  if (!pedido) return { ok: false, error: 'Pedido não encontrado.' }

  const { error: pedidoError } = await adminClient
    .from('pedidos')
    .update({ status: 'pago', pago_em: new Date().toISOString() })
    .eq('id', pedidoId)

  if (pedidoError) return { ok: false, error: pedidoError.message }

  await adminClient
    .from('comprovantes_pix')
    .update({ status: 'aprovado', validado_em: new Date().toISOString(), validado_por: membro.id })
    .eq('pedido_id', pedidoId)

  for (const item of pedido.pedido_itens) {
    if (item.produto_id) {
      const { data: prod } = await adminClient.from('produtos').select('estoque').eq('id', item.produto_id).single()
      if (prod) {
         await adminClient.from('produtos').update({ estoque: Math.max(0, prod.estoque - item.quantidade) }).eq('id', item.produto_id)
      }
    }
  }

  revalidatePath('/loja/admin/pedidos')
  return { ok: true }
}

export async function recusarPedido(pedidoId: string) {
  const { adminClient, membro } = await requireAdmin()

  const { error } = await adminClient
    .from('pedidos')
    .update({ status: 'cancelado' })
    .eq('id', pedidoId)
    .eq('terreiro_id', membro.terreiro_id)

  if (error) return { ok: false, error: error.message }

  await adminClient
    .from('comprovantes_pix')
    .update({ status: 'rejeitado', validado_por: membro.id })
    .eq('pedido_id', pedidoId)

  revalidatePath('/loja/admin/pedidos')
  return { ok: true }
}