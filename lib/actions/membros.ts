"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function redefinirSenhaMembro(
  membro_id: string,
  nova_senha: string
): Promise<{ ok: boolean; erro?: string; mensagem?: string }> {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { ok: false, erro: "Não autenticado" }

    const { data: meuMembro } = await supabase
      .from("membros")
      .select("terreiro_id, is_admin")
      .eq("user_id", user.id)
      .single()

    if (!meuMembro || !meuMembro.is_admin) {
      return { ok: false, erro: "Apenas admin pode redefinir senha" }
    }

    const { data: alvo } = await supabase
      .from("membros")
      .select("user_id, terreiro_id, nome")
      .eq("id", membro_id)
      .single()

    if (!alvo || alvo.terreiro_id !== meuMembro.terreiro_id) {
      return { ok: false, erro: "Membro não encontrado no seu terreiro" }
    }

    if (!alvo.user_id) {
      return { ok: false, erro: "Este membro não tem conta de login." }
    }

    const supabaseAdmin = createAdminClient()
    const { error } = await supabaseAdmin.auth.admin.updateUserById(alvo.user_id, {
      password: nova_senha,
    })

    if (error) {
      console.error("❌ Erro do Supabase Admin:", error.message)
      return { ok: false, erro: error.message }
    }

    return { ok: true, mensagem: `Senha de ${alvo.nome} alterada com sucesso!` }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erro desconhecido"
    console.error("❌ Erro na action:", msg)
    return { ok: false, erro: msg }
  }
}