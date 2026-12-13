"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { revalidatePath } from "next/cache"

export async function salvarLogo(logoUrl: string | null): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data: ehAdmin } = await supabase.rpc("is_admin", { t: terreiroId })
  if (!ehAdmin) return { ok: false, erro: "Apenas admin pode alterar" }

  const { data: configExistente } = await supabase.from("configuracoes_terreiro").select("terreiro_id").eq("terreiro_id", terreiroId).maybeSingle()

  if (!configExistente) {
    const { error } = await supabase.from("configuracoes_terreiro").insert({ terreiro_id: terreiroId, logo_url: logoUrl })
    if (error) return { ok: false, erro: error.message }
  } else {
    const { error } = await supabase.from("configuracoes_terreiro").update({ logo_url: logoUrl }).eq("terreiro_id", terreiroId)
    if (error) return { ok: false, erro: error.message }
  }

  revalidatePath("/", "layout")
  return { ok: true }
}

export async function buscarEnderecoTerreiro() {
  try {
    const supabase = await createClient()
    const { data } = await supabase.from("configuracoes_terreiro").select("logradouro, numero, bairro, cidade, estado, cep").limit(1).maybeSingle()
    if (!data || !data.logradouro) return null
    const partes = [data.logradouro, data.numero, data.bairro, data.cidade, data.estado, data.cep].filter(Boolean)
    return partes.join(", ")
  } catch (error) {
    return null
  }
}

export async function salvarEnderecoTerreiro(dados: {
  logradouro: string; numero: string; bairro: string; cidade: string; estado: string; cep: string;
}): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data: configExistente } = await supabase.from("configuracoes_terreiro").select("terreiro_id").eq("terreiro_id", terreiroId).maybeSingle()

  const payload = {
    logradouro: dados.logradouro || null, numero: dados.numero || null, bairro: dados.bairro || null,
    cidade: dados.cidade || null, estado: dados.estado || null, cep: dados.cep || null,
  }

  if (!configExistente) {
    const { error } = await supabase.from("configuracoes_terreiro").insert({ terreiro_id: terreiroId, ...payload })
    if (error) return { ok: false, erro: error.message }
  } else {
    const { error } = await supabase.from("configuracoes_terreiro").update(payload).eq("terreiro_id", terreiroId)
    if (error) return { ok: false, erro: error.message }
  }

  revalidatePath("/configuracoes")
  revalidatePath("/inicio")
  return { ok: true }
}

export async function salvarNomeTerreiro(nome: string): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data: ehAdmin } = await supabase.rpc("is_admin", { t: terreiroId })
  if (!ehAdmin) return { ok: false, erro: "Apenas admin pode alterar" }

  if (!nome.trim()) return { ok: false, erro: "O nome não pode ficar vazio" }

  const supabaseAdmin = createAdminClient()
  const { error } = await supabaseAdmin.from("terreiros").update({ nome: nome.trim() }).eq("id", terreiroId)

  if (error) return { ok: false, erro: error.message }
  revalidatePath("/", "layout")
  return { ok: true }
}

export async function salvarCorTerreiro(cor: string): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data: ehAdmin } = await supabase.rpc("is_admin", { t: terreiroId })
  if (!ehAdmin) return { ok: false, erro: "Apenas admin pode alterar" }

  const supabaseAdmin = createAdminClient()
  const { data: configExistente } = await supabaseAdmin.from("configuracoes_terreiro").select("terreiro_id").eq("terreiro_id", terreiroId).maybeSingle()

  if (!configExistente) {
    const { error } = await supabaseAdmin.from("configuracoes_terreiro").insert({ terreiro_id: terreiroId, cor_primaria: cor })
    if (error) return { ok: false, erro: error.message }
  } else {
    const { error } = await supabaseAdmin.from("configuracoes_terreiro").update({ cor_primaria: cor }).eq("terreiro_id", terreiroId)
    if (error) return { ok: false, erro: error.message }
  }

  revalidatePath("/", "layout")
  return { ok: true }
}

// 🆕 Função para salvar a cor do menu e header
export async function salvarCorMenu(cor: string): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data: ehAdmin } = await supabase.rpc("is_admin", { t: terreiroId })
  if (!ehAdmin) return { ok: false, erro: "Apenas admin pode alterar" }

  const supabaseAdmin = createAdminClient()
  const { data: configExistente } = await supabaseAdmin.from("configuracoes_terreiro").select("terreiro_id").eq("terreiro_id", terreiroId).maybeSingle()

  if (!configExistente) {
    const { error } = await supabaseAdmin.from("configuracoes_terreiro").insert({ terreiro_id: terreiroId, cor_menu: cor || null })
    if (error) return { ok: false, erro: error.message }
  } else {
    const { error } = await supabaseAdmin.from("configuracoes_terreiro").update({ cor_menu: cor || null }).eq("terreiro_id", terreiroId)
    if (error) return { ok: false, erro: error.message }
  }

  revalidatePath("/", "layout")
  return { ok: true }
}

// 🆕 Função para salvar a cor de fundo
export async function salvarCorFundo(cor: string): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data: ehAdmin } = await supabase.rpc("is_admin", { t: terreiroId })
  if (!ehAdmin) return { ok: false, erro: "Apenas admin pode alterar" }

  const supabaseAdmin = createAdminClient()
  const { data: configExistente } = await supabaseAdmin.from("configuracoes_terreiro").select("terreiro_id").eq("terreiro_id", terreiroId).maybeSingle()

  if (!configExistente) {
    const { error } = await supabaseAdmin.from("configuracoes_terreiro").insert({ terreiro_id: terreiroId, cor_fundo: cor || null })
    if (error) return { ok: false, erro: error.message }
  } else {
    const { error } = await supabaseAdmin.from("configuracoes_terreiro").update({ cor_fundo: cor || null }).eq("terreiro_id", terreiroId)
    if (error) return { ok: false, erro: error.message }
  }

  revalidatePath("/", "layout")
  return { ok: true }
}