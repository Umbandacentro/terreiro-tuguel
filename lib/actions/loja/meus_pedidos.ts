'use server'

import { createClient } from '@/lib/supabase/server'

export async function listarMeusPedidos() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // Busca os pedidos do usuário logado
  const { data: pedidos, error } = await supabase
    .from('pedidos')
    .select(`
      *,
      pedido_itens ( * )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error || !pedidos) return []

  // Busca o nome do terreiro para cada pedido (evitando erro de relacionamento no Supabase)
  const terreiroIds = [...new Set(pedidos.map(p => p.terreiro_id))]
  
  const { data: lojas } = await supabase
    .from('loja_configuracoes')
    .select('terreiro_id, nome_loja')
    .in('terreiro_id', terreiroIds)

  const lojasMap = new Map(lojas?.map(l => [l.terreiro_id, l.nome_loja]) || [])

  return pedidos.map(p => ({
    ...p,
    nome_loja: lojasMap.get(p.terreiro_id) || 'Loja do Terreiro'
  }))
}