"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function salvarLogo(
  logoUrl: string | null
): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { data: ehAdmin } = await supabase.rpc("is_admin", { t: terreiroId })
  if (!ehAdmin) return { ok: false, erro: "Apenas admin pode alterar" }

  // Garante que a config existe
  const { data: configExistente } = await supabase
    .from("configuracoes_terreiro")
    .select("terreiro_id")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  if (!configExistente) {
    // Cria config se não existir
    const { error } = await supabase.from("configuracoes_terreiro").insert({
      terreiro_id: terreiroId,
      logo_url: logoUrl,
    })
    if (error) return { ok: false, erro: error.message }
  } else {
    // Atualiza
    const { error } = await supabase
      .from("configuracoes_terreiro")
      .update({ logo_url: logoUrl })
      .eq("terreiro_id", terreiroId)
    if (error) return { ok: false, erro: error.message }
  }

  revalidatePath("/", "layout")
  return { ok: true }
}