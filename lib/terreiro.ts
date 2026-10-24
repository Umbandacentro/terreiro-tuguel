"use server"

import { createClient } from "@/lib/supabase/server"

export type InfoTerreiro = {
  terreiro_id: string | null
  logo_url: string | null
}

/**
 * Busca o logo do terreiro atual (ou do primeiro se anônimo)
 */
export async function buscarInfoTerreiro(): Promise<InfoTerreiro> {
  const supabase = await createClient()

  // Tenta pegar do usuário logado
  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")

  if (terreiroId) {
    const { data: config } = await supabase
      .from("configuracoes_terreiro")
      .select("logo_url")
      .eq("terreiro_id", terreiroId)
      .maybeSingle()

    return {
      terreiro_id: terreiroId,
      logo_url: config?.logo_url ?? null,
    }
  }

  // Anônimo: pega do primeiro terreiro
  const { data: terreiros } = await supabase
    .from("terreiros")
    .select("id")
    .limit(1)
    .maybeSingle()

  if (!terreiros) {
    return { terreiro_id: null, logo_url: null }
  }

  const { data: config } = await supabase
    .from("configuracoes_terreiro")
    .select("logo_url")
    .eq("terreiro_id", terreiros.id)
    .maybeSingle()

  return {
    terreiro_id: terreiros.id,
    logo_url: config?.logo_url ?? null,
  }
}