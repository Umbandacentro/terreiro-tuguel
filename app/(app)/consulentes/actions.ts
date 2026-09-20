"use server"

import { createClient as createAdminClient } from "@supabase/supabase-js"

export async function resetarSenhaConsulente(
  consulenteId: string,
  novaSenha: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!novaSenha || novaSenha.length < 6) {
    return { ok: false, erro: "A senha precisa ter pelo menos 6 caracteres." }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRole) {
    return {
      ok: false,
      erro: "Configuração do servidor incompleta (SUPABASE_SERVICE_ROLE_KEY ausente).",
    }
  }

  const admin = createAdminClient(supabaseUrl, serviceRole, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // 1) pega o user_id do consulente
  const { data: consulente, error: erroBusca } = await admin
    .from("consulentes")
    .select("user_id, nome")
    .eq("id", consulenteId)
    .maybeSingle()

  if (erroBusca || !consulente) {
    return { ok: false, erro: "Consulente não encontrado." }
  }

  if (!consulente.user_id) {
    return {
      ok: false,
      erro: "Este consulente ainda não tem login criado. Peça pra ele se cadastrar primeiro.",
    }
  }

  // 2) atualiza a senha via Admin API
  const { error: erroUpdate } = await admin.auth.admin.updateUserById(
    consulente.user_id,
    { password: novaSenha }
  )

  if (erroUpdate) {
    return { ok: false, erro: erroUpdate.message }
  }

  return { ok: true }
}