'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

// ---------- helpers ----------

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

const categoriaSchema = z.object({
  nome: z.string().trim().min(1, 'Nome obrigatório').max(120),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/, 'Slug inválido'),
  ordem: z.number().int().min(0).default(0),
  ativo: z.boolean().default(true),
})

export type CategoriaInput = z.infer<typeof categoriaSchema>

// ---------- leitura ----------

export async function listarCategorias() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categorias_produto')
    .select('id, nome, slug, ordem, ativo, created_at')
    .order('ordem', { ascending: true })
  if (error) throw new Error(error.message)
  return data ?? []
}

export type CategoriaComContagem = Awaited<ReturnType<typeof listarCategoriasComContagem>>[number]

export async function listarCategoriasComContagem() {
  const { userClient } = await requireAdmin()

  const { data: categorias, error } = await userClient
    .from('categorias_produto')
    .select('id, nome, slug, ordem, ativo, created_at')
    .order('ordem', { ascending: true })
  if (error) throw new Error(error.message)

  const { data: prods } = await userClient
    .from('produtos')
    .select('categoria_id')

  const countMap = new Map<string, number>()
  for (const p of prods ?? []) {
    if (p.categoria_id) countMap.set(p.categoria_id, (countMap.get(p.categoria_id) ?? 0) + 1)
  }

  return (categorias ?? []).map((c) => ({
    ...c,
    total_produtos: countMap.get(c.id) ?? 0,
  }))
}

// ---------- escrita ----------

export async function criarCategoria(input: CategoriaInput) {
  const { adminClient } = await requireAdmin()
  const parsed = categoriaSchema.parse(input)

  const { data: existente } = await adminClient
    .from('categorias_produto')
    .select('id')
    .eq('slug', parsed.slug)
    .maybeSingle()

  if (existente) return { ok: false as const, error: 'Já existe uma categoria com esse slug.' }

  const { data, error } = await adminClient
    .from('categorias_produto')
    .insert(parsed)
    .select()
    .single()

  if (error) return { ok: false as const, error: error.message }

  revalidatePath('/loja/admin/categorias')
  revalidatePath('/loja')
  return { ok: true as const, categoria: data }
}

export async function atualizarCategoria(id: string, input: CategoriaInput) {
  const { adminClient } = await requireAdmin()
  const parsed = categoriaSchema.parse(input)

  const { data: existente } = await adminClient
    .from('categorias_produto')
    .select('id')
    .eq('slug', parsed.slug)
    .neq('id', id)
    .maybeSingle()

  if (existente) return { ok: false as const, error: 'Já existe outra categoria com esse slug.' }

  const { error } = await adminClient
    .from('categorias_produto')
    .update(parsed)
    .eq('id', id)

  if (error) return { ok: false as const, error: error.message }

  revalidatePath('/loja/admin/categorias')
  revalidatePath('/loja')
  return { ok: true as const }
}

export async function toggleCategoria(id: string, ativo: boolean) {
  const { adminClient } = await requireAdmin()
  const { error } = await adminClient
    .from('categorias_produto')
    .update({ ativo })
    .eq('id', id)

  if (error) return { ok: false as const, error: error.message }

  revalidatePath('/loja/admin/categorias')
  revalidatePath('/loja')
  return { ok: true as const }
}

export async function excluirCategoria(id: string) {
  const { adminClient } = await requireAdmin()

  const { count } = await adminClient
    .from('produtos')
    .select('id', { count: 'exact', head: true })
    .eq('categoria_id', id)

  if ((count ?? 0) > 0) {
    return {
      ok: false as const,
      error: `Existem ${count} produto(s) nessa categoria. Mova-os antes de excluir.`,
    }
  }

  const { error } = await adminClient
    .from('categorias_produto')
    .delete()
    .eq('id', id)

  if (error) return { ok: false as const, error: error.message }

  revalidatePath('/loja/admin/categorias')
  revalidatePath('/loja')
  return { ok: true as const }
}