"use server"

import { createAdminClient } from "@/lib/supabase/admin"

export async function buscarLogoPublico() {
  try {
    const supabaseAdmin = createAdminClient()
    const { data: config, error } = await supabaseAdmin
      .from("configuracoes_terreiro")
      .select("logo_url")
      .not("logo_url", "is", null)
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error("Erro ao buscar config:", error)
      return null
    }

    return config?.logo_url || null
  } catch (error) {
    console.error("Erro inesperado ao buscar logo:", error)
    return null
  }
}

export async function buscarNomeTerreiro() {
  try {
    const supabaseAdmin = createAdminClient()
    const { data } = await supabaseAdmin
      .from("terreiros")
      .select("nome")
      .limit(1)
      .maybeSingle()

    return data?.nome || "Terreiro"
  } catch (error) {
    return "Terreiro"
  }
}