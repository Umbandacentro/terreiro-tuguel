"use server"

import { createAdminClient } from "@/lib/supabase/admin"

export async function buscarLogoPublico() {
  try {
    const supabaseAdmin = createAdminClient()

    // Busca DIRETAMENTE a configuração que tem um logo, ignorando o ID do terreiro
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

    if (!config || !config.logo_url) {
      return null
    }

    return config.logo_url
  } catch (error) {
    console.error("Erro inesperado ao buscar logo:", error)
    return null
  }
}