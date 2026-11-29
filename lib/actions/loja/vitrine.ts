'use server'

import { createClient } from '@/lib/supabase/server'

export async function listarProdutosVitrine(categoriaSlug?: string, busca?: string) {
  const supabase = await createClient()

  let query = supabase
    .from('produtos')
    .select(`
      *,
      categorias_produto ( nome, slug )
    `)
    .eq('ativo', true)
    .order('destaque', { ascending: false })
    .order('created_at', { ascending: false })

  // A CORREÇÃO DO FILTRO ESTÁ AQUI
  if (categoriaSlug) {
    // 1. Busca o ID da categoria pelo slug
    const { data: cat } = await supabase
      .from('categorias_produto')
      .select('id')
      .eq('slug', categoriaSlug)
      .maybeSingle()

    // 2. Se achou a categoria, filtra os produtos por ela
    if (cat) {
      query = query.eq('categoria_id', cat.id)
    }
  }

  if (busca) {
    query = query.ilike('nome', `%${busca}%`)
  }

  const { data: produtos, error } = await query

  if (error) throw new Error(error.message)
  if (!produtos || produtos.length === 0) return []

  const terreiroIds = [...new Set(produtos.map(p => p.terreiro_id))]

  const { data: lojas } = await supabase
    .from('loja_configuracoes')
    .select('terreiro_id, nome_loja, whatsapp_contato, modo_entrega')
    .in('terreiro_id', terreiroIds)

  const lojasMap = new Map(lojas?.map(l => [l.terreiro_id, l]) || [])

  return produtos.map(p => ({
    ...p,
    loja_configuracoes: lojasMap.get(p.terreiro_id) || null
  }))
}

export async function listarCategoriasVitrine() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categorias_produto')
    .select('id, nome, slug')
    .eq('ativo', true)
    .order('ordem')
  return data ?? []
}

export async function buscarProdutoPorId(id: string) {
  const supabase = await createClient()
  
  const { data: produto, error } = await supabase
    .from('produtos')
    .select(`
      *,
      categorias_produto ( nome, slug )
    `)
    .eq('id', id)
    .eq('ativo', true)
    .maybeSingle()

  if (error || !produto) return null

  const { data: loja } = await supabase
    .from('loja_configuracoes')
    .select('nome_loja, whatsapp_contato, modo_entrega')
    .eq('terreiro_id', produto.terreiro_id)
    .maybeSingle()

  return {
    ...produto,
    loja_configuracoes: loja || null
  }
}