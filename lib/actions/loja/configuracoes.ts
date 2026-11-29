'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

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

export async function buscarConfiguracoesLoja() {
  const { userClient, membro } = await requireAdmin()

  const { data, error } = await userClient
    .from('loja_configuracoes')
    .select('*')
    .eq('terreiro_id', membro.terreiro_id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  
  // Se não existir, retorna os valores padrão vazios
  return data || {
    terreiro_id: membro.terreiro_id,
    nome_loja: '',
    descricao: '',
    banner_url: '',
    ativo: false,
    pix_chave: '',
    pix_tipo: 'aleatoria',
    pix_titular: '',
    whatsapp_contato: '',
    modo_entrega: 'retirada'
  }
}

export async function salvarConfiguracoesLoja(formData: FormData) {
  const { adminClient, membro } = await requireAdmin()

  const nome_loja = formData.get('nome_loja') as string
  const descricao = formData.get('descricao') as string
  const pix_tipo = formData.get('pix_tipo') as string
  const pix_chave = formData.get('pix_chave') as string
  const pix_titular = formData.get('pix_titular') as string
  const whatsapp_contato = formData.get('whatsapp_contato') as string
  const modo_entrega = formData.get('modo_entrega') as string
  const ativo = formData.get('ativo') === 'true'

  const payload = {
    terreiro_id: membro.terreiro_id,
    nome_loja,
    descricao,
    pix_tipo,
    pix_chave,
    pix_titular,
    whatsapp_contato,
    modo_entrega,
    ativo
  }

  // Usando upsert (insere se não existir, atualiza se já existir)
  const { error } = await adminClient
    .from('loja_configuracoes')
    .upsert(payload, { onConflict: 'terreiro_id' })

  if (error) return { ok: false as const, error: error.message }

  revalidatePath('/loja/admin/configuracoes')
  revalidatePath('/loja')
  return { ok: true as const }
}