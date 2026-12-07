'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function processarCheckout(formData: FormData) {
  const supabase = await createClient()
  const adminClient = createAdminClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Usuário não autenticado.' }

  const carrinhoStr = formData.get('carrinho') as string
  const modo_entrega = formData.get('modo_entrega') as string
  
  const email = (formData.get('email') as string) || user.email
  const nome_cliente = formData.get('nome_cliente') as string
  const telefone = formData.get('telefone') as string
  const cpf = formData.get('cpf') as string
  const endereco_cep = formData.get('endereco_cep') as string
  const endereco_logradouro = formData.get('endereco_logradouro') as string
  const endereco_numero = formData.get('endereco_numero') as string
  const endereco_complemento = formData.get('endereco_complemento') as string
  const endereco_bairro = formData.get('endereco_bairro') as string
  const endereco_cidade = formData.get('endereco_cidade') as string
  const endereco_estado = formData.get('endereco_estado') as string

  if (!carrinhoStr) return { ok: false, error: 'Carrinho vazio.' }
  
  const itensCarrinho = JSON.parse(carrinhoStr)
  if (itensCarrinho.length === 0) return { ok: false, error: 'Carrinho vazio.' }

  const itensPorTerreiro = itensCarrinho.reduce((acc: any, item: any) => {
    const tId = item.terreiro_id
    if (!acc[tId]) acc[tId] = []
    acc[tId].push(item)
    return acc
  }, {})

  const pedidosGerados = []

  try {
    for (const terreiroId of Object.keys(itensPorTerreiro)) {
      const itens = itensPorTerreiro[terreiroId]
      const subtotal = itens.reduce((acc: number, item: any) => acc + ((item.preco_promocional || item.preco) * item.quantidade), 0)
      
      const { data: lojaConfig } = await adminClient
        .from('loja_configuracoes')
        .select('pix_chave')
        .eq('terreiro_id', terreiroId)
        .single()

      const ano = new Date().getFullYear()
      const { count } = await adminClient
        .from('pedidos')
        .select('*', { count: 'exact', head: true })
        .eq('terreiro_id', terreiroId)
      const sequencia = (count || 0) + 1
      const codigo = `PED-${ano}-${String(sequencia).padStart(4, '0')}`

      const { data: pedido, error: pedidoError } = await adminClient
        .from('pedidos')
        .insert({
          terreiro_id: terreiroId,
          user_id: user.id,
          codigo,
          nome_cliente,
          email,
          telefone,
          cpf,
          modo_entrega,
          endereco_cep, endereco_logradouro, endereco_numero, endereco_complemento,
          endereco_bairro, endereco_cidade, endereco_estado,
          subtotal,
          frete: 0,
          total: subtotal,
          status: 'aguardando_pagamento',
          pix_chave_snapshot: lojaConfig?.pix_chave || ''
        })
        .select()
        .single()

      if (pedidoError) throw new Error(pedidoError.message)

      const itensParaInserir = itens.map((item: any) => ({
        pedido_id: pedido.id,
        produto_id: item.produto_id,
        nome_produto: item.nome,
        preco_unitario: item.preco_promocional || item.preco,
        quantidade: item.quantidade,
        imagem_url: item.imagem_url
      }))

      const { error: itensError } = await adminClient
        .from('pedido_itens')
        .insert(itensParaInserir)

      if (itensError) throw new Error(itensError.message)

      pedidosGerados.push(codigo)
    }

    // Revalida o caminho atualizado
    revalidatePath('/loja/carrinho')
    
    return { ok: true, pedidoCodigo: pedidosGerados[0], todosPedidos: pedidosGerados }

  } catch (error: any) {
    return { ok: false, error: error.message }
  }
}