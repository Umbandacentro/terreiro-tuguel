import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { nome, email, senha } = body

    if (!email || !senha) {
      return NextResponse.json({ ok: false, erro: "E-mail e senha são obrigatórios" }, { status: 400 })
    }

    // 1. Verifica se quem está chamando é admin
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ ok: false, erro: "Não autenticado" }, { status: 401 })

    const { data: meuMembro } = await supabase
      .from("membros")
      .select("is_admin, terreiro_id")
      .eq("user_id", user.id)
      .single()

    if (!meuMembro || !meuMembro.is_admin) {
      return NextResponse.json({ ok: false, erro: "Apenas admin pode criar usuários" }, { status: 403 })
    }

    // 2. Cria o usuário no Auth (usando o Admin Client)
    const supabaseAdmin = createAdminClient()
    
    const { data: novoUsuario, error: erroAuth } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true, // 🆕 Marca o e-mail como confirmado na hora!
      user_metadata: { nome }
    })

    if (erroAuth) {
      // Se o usuário já existir, retorna o ID dele em vez de erro
      if (erroAuth.message.includes("already been registered")) {
        const { data: existente } = await supabaseAdmin.auth.admin.listUsers()
        const achou = existente.users.find(u => u.email === email)
        if (achou) return NextResponse.json({ ok: true, user_id: achou.id })
      }
      return NextResponse.json({ ok: false, erro: erroAuth.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true, user_id: novoUsuario.user.id })
  } catch (err: any) {
    return NextResponse.json({ ok: false, erro: err.message }, { status: 500 })
  }
}