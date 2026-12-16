'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { gerarSlug } from '@/lib/utils/slug'

async function requireSuperAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const superEmail = process.env.SUPER_ADMIN_EMAIL
  if (!superEmail || user.email !== superEmail) {
    throw new Error('Acesso negado')
  }

  return { adminClient: createAdminClient() }
}

export async function listarProdutosGlobais() {
  const { adminClient } = await requireSuperAdmin()
  const { data, error } = await adminClient
    .from('produtos')
    .select(`*, categorias_produto ( nome )`)
    .eq('is_global', true)
    .order('nome')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function listarCategoriasGlobais() {
  const { adminClient } = await requireSuperAdmin()
  const { data, error } = await adminClient
    .from('categorias_produto')
    .select('id, nome, ativo')
    .eq('is_global', true)
    .order('nome')
  if (error) throw new Error(error.message)
  return data ?? []
}

async function uploadImagens(adminClient: any, files: File[]): Promise<string[]> {
  const urls: string[] = []
  for (const file of files) {
    if (file.size === 0) continue
    if (file.size > 2 * 1024 * 1024) {
      throw new Error(`A imagem ${file.name} é muito grande (máx 2MB).`)
    }
    const ext = file.name.split('.').pop() || 'jpg'
    const fileName = `globais/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`
    const { error } = await adminClient.storage
      .from('produtos')
      .upload(fileName, file, {
        contentType: file.type || 'image/jpeg',
        cacheControl: '3600',
        upsert: false,
      })
    if (error) throw new Error(`Erro ao subir imagem: ${error.message}`)
    const { data: { publicUrl } } = adminClient.storage.from('produtos').getPublicUrl(fileName)
    urls.push(publicUrl)
  }
  return urls
}

export async function salvarProdutoGlobal(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const { adminClient } = await requireSuperAdmin()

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
    return { ok: false, error: 'Preencha os campos obrigatórios.' }
  }

  const novasImagens = formData.getAll('imagens') as File[]
  const imagensExistentesStr = formData.get('imagens_existentes') as string
  let imagensUrls: string[] = imagensExistentesStr ? JSON.parse(imagensExistentesStr) : []

  try {
    if (novasImagens.length > 0 && novasImagens[0].size > 0) {
      const novasUrls = await uploadImagens(adminClient, novasImagens)
      imagensUrls = [...imagensUrls, ...novasUrls]
    }
  } catch (err: any) {
    return { ok: false, error: err.message }
  }

  let slug = gerarSlug(nome)
  if (!editando) slug = `${slug}-${Math.random().toString(36).substring(2, 6)}`

  const payload = {
    terreiro_id: null,
    is_global: true,
    categoria_id,
    nome,
    slug,
    descricao,
    preco,
    preco_promocional,
    estoque,
    ativo,
    destaque,
    imagens_urls: imagensUrls,
  }

  let error
  if (editando) {
    const { error: err } = await adminClient.from('produtos').update(payload).eq('id', id)
    error = err
  } else {
    const { error: err } = await adminClient.from('produtos').insert(payload)
    error = err
  }

  if (error) return { ok: false, error: error.message }

  revalidatePath('/xptzyw/loja')
  revalidatePath('/loja')
  return { ok: true }
}

export async function toggleProdutoGlobal(id: string, campo: 'ativo' | 'destaque', valor: boolean): Promise<{ ok: boolean; error?: string }> {
  const { adminClient } = await requireSuperAdmin()
  const { error } = await adminClient.from('produtos').update({ [campo]: valor }).eq('id', id)
  if (error) return { ok: false, error: error.message }
  revalidatePath('/xptzyw/loja')
  revalidatePath('/loja')
  return { ok: true }
}

export async function excluirProdutoGlobal(id: string): Promise<{ ok: boolean; error?: string }> {
  const { adminClient } = await requireSuperAdmin()
  const { error } = await adminClient.from('produtos').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }
  revalidatePath('/xptzyw/loja')
  revalidatePath('/loja')
  return { ok: true }
}

export async function salvarCategoriaGlobal(dados: { id?: string; nome: string; ativo: boolean }): Promise<{ ok: boolean; error?: string }> {
  const { adminClient } = await requireSuperAdmin()
  const nome = dados.nome.trim()
  if (!nome) return { ok: false, error: 'Nome obrigatório.' }

  if (dados.id) {
    const { error } = await adminClient
      .from('categorias_produto')
      .update({ nome, ativo: dados.ativo })
      .eq('id', dados.id)
    if (error) return { ok: false, error: error.message }
  } else {
    const slug = `${gerarSlug(nome)}-${Math.random().toString(36).substring(2, 6)}`
    const { error } = await adminClient
      .from('categorias_produto')
      .insert({
        terreiro_id: null,
        is_global: true,
        nome,
        slug,
        ativo: dados.ativo,
        ordem: 0,
      })
    if (error) return { ok: false, error: error.message }
  }

  revalidatePath('/xptzyw/loja')
  revalidatePath('/loja')
  return { ok: true }
}