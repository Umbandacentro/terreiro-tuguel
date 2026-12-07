"use server"

import { createClient } from "@/lib/supabase/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { enviarEmail } from "@/lib/email"
import { templateBoasVindas } from "@/lib/emails/boas-vindas"

// Cliente admin (ignora RLS) pra buscas que precisam de dados "sensíveis"
function getAdminClient() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

function calcularIdade(dataNascimento: string): number {
  const nascimento = new Date(dataNascimento)
  const hoje = new Date()
  let idade = hoje.getFullYear() - nascimento.getFullYear()
  const mes = hoje.getMonth() - nascimento.getMonth()
  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--
  }
  return idade
}

function validarSenha(senha: string): string | null {
  if (senha.length < 6) {
    return "A senha precisa ter no mínimo 6 caracteres"
  }
  if (!/[a-zA-Z]/.test(senha)) {
    return "A senha precisa ter pelo menos 1 letra"
  }
  if (!/[0-9]/.test(senha)) {
    return "A senha precisa ter pelo menos 1 número"
  }
  return null
}

function traduzirErroAuth(mensagem: string): string {
  const m = mensagem.toLowerCase()

  if (m.includes("password should contain")) {
    return "A senha precisa ter letras e números. Ex: terreiro2026"
  }
  if (m.includes("password") && m.includes("least")) {
    return "A senha não atende os requisitos mínimos"
  }
  if (m.includes("already registered") || m.includes("already exists")) {
    return "Este e-mail já tem uma conta. Volte ao login e entre com sua senha."
  }
  if (m.includes("invalid email")) {
    return "E-mail inválido"
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Muitas tentativas. Aguarde alguns minutos e tente novamente."
  }

  return mensagem
}

export type ReservaPublicaResult =
  | {
      success: true
      numero: number
      jaExistia: boolean
      email: string
    }
  | { error: string }

// ============================================================
// RESERVA — visitante (não logado) — cria conta + consulente + reserva
// ============================================================
export async function reservarPublico(
  formData: FormData
): Promise<ReservaPublicaResult> {
  const giraId = formData.get("gira_id") as string
  const nome = (formData.get("nome") as string)?.trim()
  const email = (formData.get("email") as string)?.trim().toLowerCase()
  const telefone = (formData.get("telefone") as string)?.trim() || null
  const dataNascimento = (formData.get("data_nascimento") as string) || null
  const senha = (formData.get("senha") as string)?.trim()
  const consentimento = formData.get("consentimento") === "on"

  if (!nome || nome.length < 2) return { error: "Nome é obrigatório" }
  if (!email || !email.includes("@")) return { error: "E-mail inválido" }
  if (!telefone) return { error: "Telefone é obrigatório" }
  if (!dataNascimento) return { error: "Data de nascimento é obrigatória" }
  if (!senha) return { error: "Senha é obrigatória" }

  const erroSenha = validarSenha(senha)
  if (erroSenha) return { error: erroSenha }

  if (!consentimento)
    return { error: "É necessário aceitar o consentimento LGPD" }

  const supabase = await createClient()
  const supabaseAdmin = getAdminClient()

  // 🆕 Usa admin client pra buscar a gira (ignora RLS e garante terreiro_id)
  const { data: gira, error: erroGira } = await supabaseAdmin
    .from("giras")
    .select("id, terreiro_id, status, data")
    .eq("id", giraId)
    .single()

  if (!gira || erroGira) {
    console.error("[reserva] erro ao buscar gira:", erroGira)
    return { error: "Gira não encontrada" }
  }

  if (!gira.terreiro_id) {
    console.error("[reserva] gira sem terreiro_id:", gira)
    return {
      error: "Erro interno: gira sem terreiro vinculado. Contate o administrador.",
    }
  }

  if (gira.status !== "aberta") {
    return {
      error:
        "Esta gira não está mais aberta para reservas. Entre em contato com o terreiro.",
    }
  }

  const hoje = new Date().toISOString().split("T")[0]
  if (gira.data < hoje) return { error: "Esta gira já aconteceu" }

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { data: { nome } },
  })

  if (authError) {
    const msg = authError.message.toLowerCase()

    if (
      msg.includes("already registered") ||
      msg.includes("user already registered") ||
      msg.includes("already exists")
    ) {
      const { data: consulenteExistente } = await supabaseAdmin
        .from("consulentes")
        .select("id")
        .eq("terreiro_id", gira.terreiro_id)
        .eq("email", email)
        .maybeSingle()

      if (consulenteExistente) {
        const { data: reservaExistente } = await supabaseAdmin
          .from("reservas")
          .select("numero")
          .eq("gira_id", giraId)
          .eq("consulente_id", consulenteExistente.id)
          .maybeSingle()

        if (reservaExistente) {
          return {
            success: true,
            numero: reservaExistente.numero ?? 0,
            jaExistia: true,
            email,
          }
        }

        const { data: novaReserva, error: erroReserva } = await supabaseAdmin
          .from("reservas")
          .insert({
            terreiro_id: gira.terreiro_id,
            gira_id: giraId,
            consulente_id: consulenteExistente.id,
            status: "confirmada",
          })
          .select("numero")
          .single()

        if (erroReserva || !novaReserva) {
          return {
            error: `Erro ao criar reserva: ${
              erroReserva?.message ?? "sem dados"
            }`,
          }
        }

        return {
          success: true,
          numero: novaReserva.numero ?? 0,
          jaExistia: false,
          email,
        }
      }

      return {
        error:
          "Este e-mail já tem uma conta. Volte ao login e entre com sua senha.",
      }
    }

    return { error: traduzirErroAuth(authError.message) }
  }

  if (!authData.user) {
    return { error: "Erro ao criar acesso. Tente novamente." }
  }

  const userId = authData.user.id

  const { data: consulenteExistente } = await supabaseAdmin
    .from("consulentes")
    .select("id")
    .eq("terreiro_id", gira.terreiro_id)
    .eq("email", email)
    .maybeSingle()

  let consulenteId: string

  if (consulenteExistente) {
    consulenteId = consulenteExistente.id
    const { error: updateError } = await supabaseAdmin
      .from("consulentes")
      .update({ user_id: userId })
      .eq("id", consulenteId)

    if (updateError) {
      return { error: `Erro ao vincular conta: ${updateError.message}` }
    }
  } else {
    const idade = calcularIdade(dataNascimento)
    const ehPrioridade = idade >= 60

    const { data: novoConsulente, error: erroCriar } = await supabaseAdmin
      .from("consulentes")
      .insert({
        terreiro_id: gira.terreiro_id,
        user_id: userId,
        nome,
        email,
        telefone,
        data_nascimento: dataNascimento,
        prioridade: ehPrioridade,
        motivo_prioridade: ehPrioridade ? "idoso" : null,
        consentimento_lgpd: true,
        consentimento_em: new Date().toISOString(),
        ativo: true,
      })
      .select("id")
      .single()

    if (erroCriar || !novoConsulente) {
      return {
        error: `Erro ao criar cadastro: ${erroCriar?.message ?? "sem dados"}`,
      }
    }

    consulenteId = novoConsulente.id

    // 🆕 Envia e-mail de boas-vindas (não bloqueia se falhar)
    await enviarEmail({
      to: email,
      subject: "Bem-vindo(a) ao Terreiro Só Toyota 🌿",
      html: templateBoasVindas(nome),
    })
  }

  const { data: reservaExistente } = await supabaseAdmin
    .from("reservas")
    .select("numero")
    .eq("gira_id", giraId)
    .eq("consulente_id", consulenteId)
    .maybeSingle()

  if (reservaExistente) {
    return {
      success: true,
      numero: reservaExistente.numero ?? 0,
      jaExistia: true,
      email,
    }
  }

  const { data: novaReserva, error: erroReserva } = await supabaseAdmin
    .from("reservas")
    .insert({
      terreiro_id: gira.terreiro_id,
      gira_id: giraId,
      consulente_id: consulenteId,
      status: "confirmada",
    })
    .select("numero")
    .single()

  if (erroReserva || !novaReserva) {
    return {
      error: `Erro ao criar reserva: ${erroReserva?.message ?? "sem dados"}`,
    }
  }

  return {
    success: true,
    numero: novaReserva.numero ?? 0,
    jaExistia: false,
    email,
  }
}

// ============================================================
// RESERVA — consulente JÁ LOGADO — só cria reserva
// ============================================================
export async function reservarComoLogado(
  giraId: string
): Promise<ReservaPublicaResult> {
  const supabase = await createClient()
  const supabaseAdmin = getAdminClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Você precisa estar logado. Faça login e tente novamente." }
  }

  const { data: consulente } = await supabaseAdmin
    .from("consulentes")
    .select("id, email, terreiro_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!consulente) {
    return {
      error:
        "Você não tem cadastro como consulente. Entre em contato com o terreiro.",
    }
  }

  const { data: gira } = await supabaseAdmin
    .from("giras")
    .select("id, terreiro_id, status, data")
    .eq("id", giraId)
    .single()

  if (!gira) return { error: "Gira não encontrada" }

  if (gira.terreiro_id !== consulente.terreiro_id) {
    return { error: "Esta gira não é do seu terreiro." }
  }

  if (gira.status !== "aberta") {
    return {
      error:
        "Esta gira não está mais aberta para reservas. Entre em contato com o terreiro.",
    }
  }

  const hoje = new Date().toISOString().split("T")[0]
  if (gira.data < hoje) return { error: "Esta gira já aconteceu" }

  const { data: reservaExistente } = await supabaseAdmin
    .from("reservas")
    .select("numero")
    .eq("gira_id", giraId)
    .eq("consulente_id", consulente.id)
    .maybeSingle()

  if (reservaExistente) {
    return {
      success: true,
      numero: reservaExistente.numero ?? 0,
      jaExistia: true,
      email: consulente.email ?? "",
    }
  }

  const { data: novaReserva, error: erroReserva } = await supabaseAdmin
    .from("reservas")
    .insert({
      terreiro_id: gira.terreiro_id,
      gira_id: giraId,
      consulente_id: consulente.id,
      status: "confirmada",
    })
    .select("numero")
    .single()

  if (erroReserva || !novaReserva) {
    return {
      error: `Erro ao criar reserva: ${erroReserva?.message ?? "sem dados"}`,
    }
  }

  return {
    success: true,
    numero: novaReserva.numero ?? 0,
    jaExistia: false,
    email: consulente.email ?? "",
  }
}