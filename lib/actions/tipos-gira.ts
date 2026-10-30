"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function salvarTipoGira(dados: { id?: string, nome: string, descricao: string, destinatarios: string[] }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: membro } = await supabase.from("membros").select("terreiro_id, is_admin").eq("user_id", user.id).single()
  if (!membro?.is_admin) return { ok: false, erro: "Apenas admin" }

  const payload = {
    terreiro_id: membro.terreiro_id,
    nome: dados.nome,
    descricao: dados.descricao,
    destinatarios: dados.destinatarios
  }

  const { error } = dados.id 
    ? await supabase.from("tipos_gira").update(payload).eq("id", dados.id)
    : await supabase.from("tipos_gira").insert(payload)

  if (error) return { ok: false, erro: error.message }

  revalidatePath("/tipos-gira")
  return { ok: true }
}

export async function deletarTipoGira(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from("tipos_gira").delete().eq("id", id)
  if (error) return { ok: false, erro: error.message }
  revalidatePath("/tipos-gira")
  return { ok: true }
}