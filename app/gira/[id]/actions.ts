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
  | { success: true; numero: number; jaExistia: boolean }
  | { error: string }

export async function reservarPublico(
  formData: FormData
): Promise<ReservaPublicaResult> {
  const giraId = formData.get("gira_id") as string
  const nome = (formData.get("nome") as string)?.trim()
  const email = (formData.get("email") as string)?.trim().toLowerCase()
  const telefone = (formData.get("telefone") as string)?.trim() || null
  const dataNascimento = (formData.get("data_nascimento") as string) || null
  const consentimento = formData.get("consentimento") === "on"

  // Validações
  if (!nome || nome.length < 2) {
    return { error: "Nome é obrigatório" }
  }
  if (!email || !email.includes("@")) {
    return { error: "E-mail inválido" }
  }
  if (!telefone) {
    return { error: "Telefone é obrigatório" }
  }
  if (!dataNascimento) {
    return { error: "Data de nascimento é obrigatória" }
  }
  if (!consentimento) {
    return { error: "É necessário aceitar o consentimento LGPD" }
  }

  const supabase = await createClient()

  // 1. Busca a gira
  const { data: gira } = await supabase
    .from("giras")
    .select("id, terreiro_id, status, data")
    .eq("id", giraId)
    .single()

  if (!gira) {
    return { error: "Gira não encontrada" }
  }

  // 2. Só permite reservar se estiver aberta
  if (gira.status !== "aberta") {
    return {
      error:
        "Esta gira não está mais aberta para reservas. Entre em contato com o terreiro.",
    }
  }

  const hoje = new Date().toISOString().split("T")[0]
  if (gira.data < hoje) {
    return { error: "Esta gira já aconteceu" }
  }

  // 3. Busca ou cria consulente
  const { data: consulenteExistente } = await supabase
    .from("consulentes")
    .select("id, user_id")
    .eq("terreiro_id", gira.terreiro_id)
    .eq("email", email)
    .maybeSingle()

  let consulenteId: string

  if (consulenteExistente) {
    consulenteId = consulenteExistente.id
  } else {
    // Calcula prioridade automática
    const idade = calcularIdade(dataNascimento)
    const ehPrioridade = idade >= 60

    const { data: novoConsulente, error: erroCriar } = await supabase
      .from("consulentes")
      .insert({
        terreiro_id: gira.terreiro_id,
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
        error: "Erro ao criar cadastro. Tente novamente em instantes.",
      }
    }

    consulenteId = novoConsulente.id
  }

  // 4. Verifica se já tem reserva nessa gira
  const { data: reservaExistente } = await supabase
    .from("reservas")
    .select("id, numero")
    .eq("gira_id", giraId)
    .eq("consulente_id", consulenteId)
    .maybeSingle()

  if (reservaExistente) {
    // Já tem reserva → só envia link de novo
    await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
        shouldCreateUser: true,
      },
    })

    return {
      success: true,
      numero: reservaExistente.numero ?? 0,
      jaExistia: true,
    }
  }

  // 5. Cria reserva
  const { data: novaReserva, error: erroReserva } = await supabase
    .from("reservas")
    .insert({
      terreiro_id: gira.terreiro_id,
      gira_id: giraId,
      consulente_id: consulenteId,
      status: "confirmada",
    })
    .select("id, numero")
    .single()

  if (erroReserva || !novaReserva) {
    return { error: "Erro ao criar reserva. Tente novamente." }
  }

  // 6. Envia link mágico (cria user no Auth se não existir)
  await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
      shouldCreateUser: true,
    },
  })

  return {
    success: true,
    numero: novaReserva.numero ?? 0,
    jaExistia: false,
  }
}