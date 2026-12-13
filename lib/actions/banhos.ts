"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function salvarBanho(dados: {
  id?: string
  nome: string
  tipo_id: string
  objetivos: string
  tipo_preparo: string
  modo_preparo: string
  antes_aplicar: string
  como_aplicar: string
  depois_banho: string
  descarte_sobras: string
  contraindicacoes: string
  ativo: boolean
  elementos: { id: string, quantidade: string }[]
}): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const payload = {
    terreiro_id: terreiroId,
    nome: dados.nome,
    tipo_id: dados.tipo_id,
    objetivos: dados.objetivos,
    tipo_preparo: dados.tipo_preparo,
    modo_preparo: dados.modo_preparo,
    antes_aplicar: dados.antes_aplicar,
    como_aplicar: dados.como_aplicar,
    depois_banho: dados.depois_banho,
    descarte_sobras: dados.descarte_sobras,
    contraindicacoes: dados.contraindicacoes,
    ativo: dados.ativo,
  }

  let banhoId = dados.id

  if (dados.id) {
    // Atualizar
    const { error } = await supabase.from("banhos").update(payload).eq("id", dados.id)
    if (error) return { ok: false, erro: error.message }
    
    // Limpa os elementos antigos para inserir os novos
    await supabase.from("banho_elementos").delete().eq("banho_id", dados.id)
  } else {
    // Criar
    const { data: novo, error } = await supabase.from("banhos").insert(payload).select("id").single()
    if (error || !novo) return { ok: false, erro: error?.message || "Erro ao criar" }
    banhoId = novo.id
  }

  // Salvar os elementos (Muitos para Muitos)
  if (banhoId && dados.elementos.length > 0) {
    const elementosPayload = dados.elementos.map((el, index) => ({
      banho_id: banhoId,
      elemento_id: el.id,
      quantidade: el.quantidade,
      ordem: index + 1
    }))
    const { error: elError } = await supabase.from("banho_elementos").insert(elementosPayload)
    if (elError) return { ok: false, erro: elError.message }
  }

  revalidatePath("/banhos")
  return { ok: true }
}

export async function toggleAtivoBanho(id: string, ativo: boolean) {
  const supabase = await createClient()
  await supabase.from("banhos").update({ ativo }).eq("id", id)
  revalidatePath("/banhos")
}

export async function deletarBanho(id: string): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from("banhos").delete().eq("id", id)
  if (error) return { ok: false, erro: error.message }
  revalidatePath("/banhos")
  return { ok: true }
}
// ... (mantenha o que já existe em cima)

// 🆕 CRIAR TIPO DE BANHO RÁPIDO
export async function criarTipoBanho(nome: string): Promise<{ ok: boolean; data?: any; erro?: string }> {
  const supabase = await createClient()
  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data, error } = await supabase
    .from("tipos_banho")
    .insert({ terreiro_id: terreiroId, nome: nome.trim() })
    .select()
    .single()

  if (error) return { ok: false, erro: error.message }
  return { ok: true, data }
}

// 🆕 CRIAR ELEMENTO RÁPIDO
export async function criarElemento(nome: string): Promise<{ ok: boolean; data?: any; erro?: string }> {
  const supabase = await createClient()
  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data, error } = await supabase
    .from("elementos")
    .insert({ terreiro_id: terreiroId, nome: nome.trim() })
    .select()
    .single()

  if (error) return { ok: false, erro: error.message }
  return { ok: true, data }
}