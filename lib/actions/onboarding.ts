"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export async function criarTerreiro(dados: {
  nomeTerreiro: string
  nomeAdmin: string
  email: string
  senha: string
  corPrimaria: string
  corMenu: string
  corFundo: string
  importarOrixas: boolean
  importarEntidades: boolean
  importarPontos: boolean
  importarTiposGira: boolean
  importarErvas: boolean // 🆕 Adicionado
  importarLoja: boolean
}): Promise<{ ok: boolean; erro?: string }> {
  
  // VERIFICAÇÃO DE SUPER ADMIN
  const supabaseUser = await createClient()
  const { data: { user } } = await supabaseUser.auth.getUser()
  const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL

  if (!user || user.email !== SUPER_ADMIN_EMAIL) {
    return { ok: false, erro: "Acesso negado. Apenas o administrador da plataforma pode criar terreiros." }
  }

  const supabaseAdmin = createAdminClient()

  try {
    const slug = dados.nomeTerreiro.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "")

    const { data: terreiroExistente } = await supabaseAdmin.from("terreiros").select("id").eq("slug", slug).maybeSingle()
    if (terreiroExistente) return { ok: false, erro: "Já existe um terreiro com esse nome." }

    // 1. Cria o Usuário
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: dados.email, password: dados.senha, email_confirm: true, user_metadata: { nome: dados.nomeAdmin }
    })

    if (authError || !authData.user) return { ok: false, erro: "Erro ao criar usuário: " + authError?.message }
    const userId = authData.user.id

    // 2. Cria o Terreiro
    const { data: novoTerreiro, error: terreiroError } = await supabaseAdmin.from("terreiros").insert({ nome: dados.nomeTerreiro, slug: slug }).select("id").single()
    if (terreiroError || !novoTerreiro) {
      await supabaseAdmin.auth.admin.deleteUser(userId)
      return { ok: false, erro: "Erro ao criar terreiro: " + terreiroError?.message }
    }
    const terreiroId = novoTerreiro.id

    // 3. Vincula o Admin
    const { error: membroError } = await supabaseAdmin.from("membros").insert({
      user_id: userId, terreiro_id: terreiroId, nome: dados.nomeAdmin, is_admin: true
    })

    if (membroError) {
      await supabaseAdmin.from("terreiros").delete().eq("id", terreiroId)
      await supabaseAdmin.auth.admin.deleteUser(userId)
      return { ok: false, erro: "Erro ao vincular administrador: " + membroError.message }
    }

    // 4. Salva as Cores Iniciais
    await supabaseAdmin.from("configuracoes_terreiro").insert({ 
      terreiro_id: terreiroId,
      cor_primaria: dados.corPrimaria || "#d97706",
      cor_menu: dados.corMenu || null,
      cor_fundo: dados.corFundo || "#fffbeb"
    })

    // 5. 📦 MÓDULO DE IMPORTAÇÃO (Clonagem de dados)
    if (
      dados.importarOrixas || 
      dados.importarEntidades || 
      dados.importarPontos || 
      dados.importarTiposGira || 
      dados.importarErvas || // 🆕
      dados.importarLoja
    ) {
      const { error: rpcError } = await supabaseAdmin.rpc('clonar_dados_padrao_terreiro', {
        p_destino_id: terreiroId,
        p_importar_orixas: dados.importarOrixas,
        p_importar_entidades: dados.importarEntidades,
        p_importar_pontos: dados.importarPontos,
        p_importar_tipos_gira: dados.importarTiposGira,
        p_importar_ervas: dados.importarErvas, // 🆕
        p_importar_loja: dados.importarLoja
      })
      
      if (rpcError) {
        console.error("Erro ao importar dados padrão:", rpcError)
        // O terreiro já foi criado, então apenas logamos o erro para não travar o fluxo.
      }
    }

    return { ok: true }
  } catch (error: any) {
    console.error("Erro no onboarding:", error)
    return { ok: false, erro: "Erro inesperado ao criar o terreiro." }
  }
}