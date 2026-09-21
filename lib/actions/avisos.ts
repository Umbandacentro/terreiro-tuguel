"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export type AvisoInput = {
  id?: string
  titulo: string
  mensagem: string | null
  imagem_url: string | null
  imagem_storage_path: string | null
  ativo: boolean
  data_inicio: string
  data_fim: string | null
}

export async function salvarAviso(
  input: AvisoInput
): Promise<{ ok: boolean; erro?: string; id?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const payload = {
    terreiro_id: terreiroId,
    titulo: input.titulo.trim(),
    mensagem: input.mensagem?.trim() || null,
    imagem_url: input.imagem_url,
    imagem_storage_path: input.imagem_storage_path,
    ativo: input.ativo,
    data_inicio: input.data_inicio,
    data_fim: input.data_fim,
    atualizado_em: new Date().toISOString(),
  }

  if (!payload.titulo) return { ok: false, erro: "Título é obrigatório" }

  if (input.id) {
    const { error } = await supabase
      .from("avisos")
      .update(payload)
      .eq("id", input.id)
    if (error) return { ok: false, erro: error.message }
    revalidatePath("/avisos")
    return { ok: true, id: input.id }
  } else {
    const { data, error } = await supabase
      .from("avisos")
      .insert(payload)
      .select("id")
      .single()
    if (error) return { ok: false, erro: error.message }
    revalidatePath("/avisos")
    return { ok: true, id: data.id }
  }
}

export async function deletarAviso(
  id: string
): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from("avisos").delete().eq("id", id)
  if (error) return { ok: false, erro: error.message }
  revalidatePath("/avisos")
  return { ok: true }
}

export async function alternarAtivoAviso(
  id: string,
  ativo: boolean
): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const { error } = await supabase
    .from("avisos")
    .update({ ativo, atualizado_em: new Date().toISOString() })
    .eq("id", id)
  if (error) return { ok: false, erro: error.message }
  revalidatePath("/avisos")
  return { ok: true }
}