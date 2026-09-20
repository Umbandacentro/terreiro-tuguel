"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function atualizarOrixasVisiveis(
  visivel: boolean
): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, erro: "Não autenticado" }
  }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")

  if (!terreiroId) {
    return { ok: false, erro: "Terreiro não encontrado" }
  }

  const { error } = await supabase
    .from("configuracoes_terreiro")
    .upsert(
      {
        terreiro_id: terreiroId,
        orixas_visiveis_logados: visivel,
        atualizado_em: new Date().toISOString(),
      },
      { onConflict: "terreiro_id" }
    )

  if (error) {
    return { ok: false, erro: error.message }
  }

  // Revalida páginas afetadas
  revalidatePath("/configuracoes")
  revalidatePath("/orixas")

  return { ok: true }
}

export async function lerOrixasVisiveis(): Promise<boolean> {
  const supabase = await createClient()

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return false

  const { data } = await supabase
    .from("configuracoes_terreiro")
    .select("orixas_visiveis_logados")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  return data?.orixas_visiveis_logados ?? false
}