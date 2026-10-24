"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export type AtualizarPerfilInput = {
  nome: string
  telefone: string | null
  cep: string | null
  logradouro: string | null
  numero: string | null
  complemento: string | null
  bairro: string | null
  cidade: string | null
  estado: string | null
  data_nascimento: string | null
  consentimento_nivel: "completo" | "parcial" | "negado"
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

export async function atualizarMeuPerfil(
  input: AtualizarPerfilInput
): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, terreiro_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!consulente) return { ok: false, erro: "Consulente não encontrado" }

  if (!input.nome || input.nome.length < 2) {
    return { ok: false, erro: "Nome é obrigatório" }
  }

  // Recalcula prioridade se tiver data de nascimento
  let ehPrioridade = false
  let motivoPrioridade: string | null = null

  if (input.data_nascimento) {
    const idade = calcularIdade(input.data_nascimento)
    if (idade >= 60) {
      ehPrioridade = true
      motivoPrioridade = "idoso"
    }
  }

  const consentimentoLgpd = input.consentimento_nivel !== "negado"

  const { error } = await supabase
    .from("consulentes")
    .update({
      nome: input.nome.trim(),
      telefone: input.telefone,
      cep: input.cep,
      logradouro: input.logradouro,
      numero: input.numero,
      complemento: input.complemento,
      bairro: input.bairro,
      cidade: input.cidade,
      estado: input.estado,
      data_nascimento: input.data_nascimento,
      prioridade: ehPrioridade,
      motivo_prioridade: motivoPrioridade,
      consentimento_lgpd: consentimentoLgpd,
      consentimento_nivel: input.consentimento_nivel,
      consentimento_em: consentimentoLgpd
        ? new Date().toISOString()
        : null,
    })
    .eq("id", consulente.id)

  if (error) return { ok: false, erro: error.message }

  revalidatePath("/meu-perfil")
  revalidatePath("/meus-atendimentos")
  return { ok: true }
}

export async function trocarMinhaSenha(
  novaSenha: string
): Promise<{ ok: boolean; erro?: string }> {
  if (!novaSenha || novaSenha.length < 6) {
    return { ok: false, erro: "A senha precisa ter no mínimo 6 caracteres" }
  }
  if (!/[a-zA-Z]/.test(novaSenha)) {
    return { ok: false, erro: "A senha precisa ter pelo menos 1 letra" }
  }
  if (!/[0-9]/.test(novaSenha)) {
    return { ok: false, erro: "A senha precisa ter pelo menos 1 número" }
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { error } = await supabase.auth.updateUser({ password: novaSenha })

  if (error) return { ok: false, erro: error.message }

  return { ok: true }
}