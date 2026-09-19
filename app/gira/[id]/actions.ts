"use server"

import { createClient } from "@/lib/supabase/server"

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

export type ReservaPublicaResult =
  | {
      success: true
      numero: number
      jaExistia: boolean
      email: string
    }
  | { error: string }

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
  if (!senha || senha.length < 6)
    return { error: "Senha muito curta (mínimo 6 caracteres)" }
  if (!consentimento)
    return { error: "É necessário aceitar o consentimento LGPD" }

  const supabase = await createClient()

  const { data: gira } = await supabase
    .from("giras")
    .select("id, terreiro_id, status, data")
    .eq("id", giraId)
    .single()

  if (!gira) return { error: "Gira não encontrada" }

  if (gira.status !== "aberta") {
    return {
      error:
        "Esta gira não está mais aberta para reservas. Entre em contato com o terreiro.",
    }
  }

  const hoje = new Date().toISOString().split("T")[0]
  if (gira.data < hoje) return { error: "Esta gira já aconteceu" }

  // 1. Verifica se já existe conta (auth.users) com esse e-mail
  //    Faz signUp PRIMEIRO pra descobrir isso
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { data: { nome } },
  })

  // Se o e-mail já existe → pede pra logar
  if (authError) {
    if (
      authError.message.toLowerCase().includes("already registered") ||
      authError.message.toLowerCase().includes("user already registered") ||
      authError.message.toLowerCase().includes("already exists")
    ) {
      // Verifica se tem reserva nessa gira
      const { data: consulenteExistente } = await supabase
        .from("consulentes")
        .select("id")
        .eq("terreiro_id", gira.terreiro_id)
        .eq("email", email)
        .maybeSingle()

      if (consulenteExistente) {
        const { data: reservaExistente } = await supabase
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

        // Cria reserva nova pra ele
        const { data: novaReserva, error: erroReserva } = await supabase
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
          return { error: "Erro ao criar reserva. Tente novamente." }
        }

        return {
          success: true,
          numero: novaReserva.numero ?? 0,
          jaExistia: false,
          email,
        }
      }

      // E-mail já tem conta, mas sem consulente → pede login
      return {
        error:
          "Este e-mail já tem uma conta. Volte ao login e entre com sua senha.",
      }
    }

    return { error: "Erro ao criar acesso: " + authError.message }
  }

  if (!authData.user) {
    return { error: "Erro ao criar acesso. Tente novamente." }
  }

  const userId = authData.user.id

  // 2. Agora o client tá authenticated. Cria/busca consulente.
  const { data: consulenteExistente } = await supabase
    .from("consulentes")
    .select("id")
    .eq("terreiro_id", gira.terreiro_id)
    .eq("email", email)
    .maybeSingle()

  let consulenteId: string

  if (consulenteExistente) {
    consulenteId = consulenteExistente.id
    // Vincula user_id
    await supabase
      .from("consulentes")
      .update({ user_id: userId })
      .eq("id", consulenteId)
  } else {
    const idade = calcularIdade(dataNascimento)
    const ehPrioridade = idade >= 60

    const { data: novoConsulente, error: erroCriar } = await supabase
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
        error:
          "Erro ao criar cadastro. Tente novamente em instantes.",
      }
    }

    consulenteId = novoConsulente.id
  }

  // 3. Cria reserva
  const { data: reservaExistente } = await supabase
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

  const { data: novaReserva, error: erroReserva } = await supabase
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
    return { error: "Erro ao criar reserva. Tente novamente." }
  }

  return {
    success: true,
    numero: novaReserva.numero ?? 0,
    jaExistia: false,
    email,
  }
}