'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { gerarSlug } from '@/lib/utils/slug'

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

  return { userClient, adminClient: await createClient(), membro }
}

// ---------- Leitura ----------

export async function listarProdutosAdmin() {
  const { userClient, membro } = await requireAdmin()

  const { data, error } = await userClient
    .from('produtos')
    .select(`
      *,
      categorias_produto ( nome )
    `)
    .eq('terreiro_id', membro.terreiro_id)
    .eq('is_global', false)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function listarCategoriasAtivas() {
  const { userClient, membro } = await requireAdmin()

  const { data } = await userClient
    .from('categorias_produto')
    .select('id, nome, is_global')
    .eq('ativo', true)
    .or(`is_global.eq.true,terreiro_id.eq.${membro.terreiro_id}`)
    .order('ordem')

  return data ?? []
}

// ---------- Upload de Imagem ----------

async function uploadImagens(
  adminClient: any,
  files: File[],
  terreiroId: string
): Promise<string[]> {
  const urls: string[] = []

  for (const file of files) {
    if (file.size === 0) continue // ignora inputs vazios

    // 🔍 Diagnóstico: aparece nos logs da Vercel
    console.log('📸 Upload:', {
      name: file.name,
      size: file.size,
      type: file.type,
    })

    if (file.size > 2 * 1024 * 1024) {
      throw new Error(`A imagem ${file.name} é muito grande (máx 2MB). Tire um print ou reduza a qualidade.`)
    }

    const ext = file.name.split('.').pop() || 'jpg'
    const fileName = `${terreiroId}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`

    const { error } = await adminClient.storage
      .from('produtos')
      .upload(fileName, file, {
        contentType: file.type || 'image/jpeg',
        cacheControl: '3600',
        upsert: false,
      })

    if (error) {
      console.error('❌ Erro Supabase Storage:', error)
      throw new Error(`Erro ao subir imagem: ${error.message}`)
    }

    const { data: { publicUrl } } = adminClient.storage
      .from('produtos')
      .getPublicUrl(fileName)

    urls.push(publicUrl)
  }

  return urls
}

// ---------- Escrita ----------

export async function salvarProduto(formData: FormData) {
  const { adminClient, membro } = await requireAdmin()

  const id = formData.get('id') as string | null
  const editando = Boolean(id)

  const nome = formData.get('nome') as string
  const categoria_id = formData.get('categoria_id') as string
  const descricao = formData.get('descricao') as string
  const preco = Number(formData.get('preco'))
  const preco_promocional_str = formData.get('preco_promocional') as string
  const preco_promocional = preco_promocional_str ? Number(preco_promocional_str) : null
  const estoque = Number(formData.get('estoque'))
  const ativo = formData.get('ativo') === 'true'
  const destaque = formData.get('destaque') === 'true'

  if (!nome || !categoria_id || isNaN(preco) || isNaN(estoque)) {
    return { ok: false, error: 'Preencha os campos obrigatórios corretamente.' }
  }

  // 1. Processar Novas Imagens
  const novasImagens = formData.getAll('imagens') as File[]
  const imagensExistentesStr = formData.get('imagens_existentes') as string
  let imagensUrls: string[] = imagensExistentesStr ? JSON.parse(imagensExistentesStr) : []

  try {
    if (novasImagens.length > 0 && novasImagens[0].size > 0) {
      if (novasImagens.length + imagensUrls.length > 4) {
        return { ok: false, error: 'O limite máximo é de 4 imagens por produto.' }
      }
      const novasUrls = await uploadImagens(adminClient, novasImagens, membro.terreiro_id)
      imagensUrls = [...imagensUrls, ...novasUrls]
    }
  } catch (err: any) {
    return { ok: false, error: err.message }
  }

  // 2. Gerar Slug
  let slug = gerarSlug(nome)
  if (!editando) {
    slug = `${slug}-${Math.random().toString(36).substring(2, 6)}`
  }

  const payload = {
    terreiro_id: membro.terreiro_id,
    is_global: false,
    categoria_id,
    nome,
    slug,
    descricao,
    preco,
    preco_promocional,
    estoque,
    ativo,
    destaque,
    imagens_urls: imagensUrls
  }

  let error
  if (editando) {
    const { error: err } = await adminClient
      .from('produtos')
      .update(payload)
      .eq('id', id)
      .eq('terreiro_id', membro.terreiro_id)
    error = err
  } else {
    const { error: err } = await adminClient
      .from('produtos')
      .insert(payload)
    error = err
  }

  if (error) return { ok: false, error: error.message }

  revalidatePath('/loja/admin/produtos')
  revalidatePath('/loja')
  return { ok: true }
}

export async function toggleProduto(id: string, campo: 'ativo' | 'destaque', valor: boolean) {
  const { adminClient, membro } = await requireAdmin()

  const { error } = await adminClient
    .from('produtos')
    .update({ [campo]: valor })
    .eq('id', id)
    .eq('terreiro_id', membro.terreiro_id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/loja/admin/produtos')
  revalidatePath('/loja')
  return { ok: true }
}

export async function excluirProduto(id: string) {
  const { adminClient, membro } = await requireAdmin()

  const { error } = await adminClient
    .from('produtos')
    .delete()
    .eq('id', id)
    .eq('terreiro_id', membro.terreiro_id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/loja/admin/produtos')
  revalidatePath('/loja')
  return { ok: true }
}