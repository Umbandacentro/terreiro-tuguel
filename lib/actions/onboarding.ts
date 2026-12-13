"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export async function criarTerreiro(dados: {
  nomeTerreiro: string
  nomeAdmin: string
  email: string
  senha: string
}): Promise<{ ok: boolean; erro?: string }> {
  
  // 🆕 VERIFICAÇÃO DE SUPER ADMIN via Variável de Ambiente
  const supabaseUser = await createClient()
  const { data: { user } } = await supabaseUser.auth.getUser()

  const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL

  if (!user || user.email !== SUPER_ADMIN_EMAIL) {
    return { ok: false, erro: "Acesso negado. Apenas o administrador da plataforma pode criar terreiros." }
  }
  // --------------------------------------------------

  const supabaseAdmin = createAdminClient()

  try {
    // 1. Cria um "slug" para o terreiro
    const slug = dados.nomeTerreiro
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "")

    // 2. Verifica se o slug já existe
    const { data: terreiroExistente } = await supabaseAdmin
      .from("terreiros")
      .select("id")
      .eq("slug", slug)
      .maybeSingle()

    if (terreiroExistente) {
      return { ok: false, erro: "Já existe um terreiro com esse nome. Tente adicionar uma cidade ou complemento." }
    }

    // 3. Cria o usuário no Auth do Supabase
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: dados.email,
      password: dados.senha,
      email_confirm: true,
      user_metadata: { nome: dados.nomeAdmin }
    })

    if (authError || !authData.user) {
      return { ok: false, erro: "Erro ao criar usuário: " + authError?.message }
    }

    const userId = authData.user.id

    // 4. Cria o Terreiro
    const { data: novoTerreiro, error: terreiroError } = await supabaseAdmin
      .from("terreiros")
      .insert({
        nome: dados.nomeTerreiro,
        slug: slug,
      })
      .select("id")
      .single()

    if (terreiroError || !novoTerreiro) {
      await supabaseAdmin.auth.admin.deleteUser(userId)
      return { ok: false, erro: "Erro ao criar terreiro: " + terreiroError?.message }
    }

    const terreiroId = novoTerreiro.id

    // 5. Vincula o usuário como ADMIN na tabela membros
    const { error: membroError } = await supabaseAdmin
      .from("membros")
      .insert({
        user_id: userId,
        terreiro_id: terreiroId,
        nome: dados.nomeAdmin,
        is_admin: true
      })

    if (membroError) {
      await supabaseAdmin.from("terreiros").delete().eq("id", terreiroId)
      await supabaseAdmin.auth.admin.deleteUser(userId)
      return { ok: false, erro: "Erro ao vincular administrador: " + membroError.message }
    }

    // 6. Cria a linha em branco na tabela de configurações
    await supabaseAdmin.from("configuracoes_terreiro").insert({
      terreiro_id: terreiroId,
    })

    return { ok: true }

  } catch (error: any) {
    console.error("Erro no onboarding:", error)
    return { ok: false, erro: "Erro inesperado ao criar o terreiro." }
  }
}