"use server"

import { createClient } from "@/lib/supabase/server"
import { enviarEmail } from "@/lib/email"
import { templateBoasVindas } from "@/lib/emails/boas-vindas"

export type CadastroResult =
  | { ok: true; email: string }
  | { ok: false; erro: string }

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
  if (senha.length < 6) return "A senha precisa ter no mínimo 6 caracteres"
  if (!/[a-zA-Z]/.test(senha)) return "A senha precisa ter pelo menos 1 letra"
  if (!/[0-9]/.test(senha)) return "A senha precisa ter pelo menos 1 número"
  return null
}

function traduzirErroAuth(mensagem: string): string {
  const m = mensagem.toLowerCase()
  if (
    m.includes("already registered") ||
    m.includes("already exists") ||
    m.includes("user already")
  ) {
    return "Este e-mail já tem uma conta. Volte ao login e entre com sua senha."
  }
  if (m.includes("invalid email")) return "E-mail inválido"
  if (m.includes("password")) return "A senha não atende os requisitos mínimos"
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Muitas tentativas. Aguarde alguns minutos."
  }
  return mensagem
}

export async function cadastrarConsulente(
  formData: FormData
): Promise<CadastroResult> {
  const nome = (formData.get("nome") as string)?.trim()
  const email = (formData.get("email") as string)?.trim().toLowerCase()
  const telefone = (formData.get("telefone") as string)?.trim() || null
  const dataNascimento = (formData.get("data_nascimento") as string) || null
  const senha = (formData.get("senha") as string)?.trim()
  const consentimento = formData.get("consentimento") === "on"

  if (!nome || nome.length < 2) return { ok: false, erro: "Nome é obrigatório" }
  if (!email || !email.includes("@"))
    return { ok: false, erro: "E-mail inválido" }
  if (!telefone) return { ok: false, erro: "Telefone é obrigatório" }
  if (!dataNascimento)
    return { ok: false, erro: "Data de nascimento é obrigatória" }
  if (!senha) return { ok: false, erro: "Senha é obrigatória" }

  const erroSenha = validarSenha(senha)
  if (erroSenha) return { ok: false, erro: erroSenha }

  if (!consentimento) {
    return { ok: false, erro: "É necessário aceitar o consentimento LGPD" }
  }

  const supabase = await createClient()

  // Descobre o terreiro (multi-tenant: pega o primeiro ativo)
  // ⚠️ CORRIGIDO: tabela é "terreiros" (plural), não "terreiro"
  const { data: terreiro, error: erroTerreiro } = await supabase
    .from("terreiros")
    .select("id")
    .limit(1)
    .maybeSingle()

  if (erroTerreiro) {
    console.error("[cadastro] erro ao buscar terreiro:", erroTerreiro)
    return {
      ok: false,
      erro: "Erro ao buscar terreiro. Contate o administrador.",
    }
  }

  if (!terreiro) {
    return {
      ok: false,
      erro: "Nenhum terreiro encontrado. Contate o administrador.",
    }
  }

  // Verifica se já existe consulente com esse email
  const { data: consulenteExistente } = await supabase
    .from("consulentes")
    .select("id")
    .eq("terreiro_id", terreiro.id)
    .eq("email", email)
    .maybeSingle()

  if (consulenteExistente) {
    return {
      ok: false,
      erro: "Este e-mail já tem cadastro. Volte ao login e entre com sua senha.",
    }
  }

  // Cria usuário no Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { data: { nome } },
  })

  if (authError) {
    return { ok: false, erro: traduzirErroAuth(authError.message) }
  }

  if (!authData.user) {
    return { ok: false, erro: "Erro ao criar acesso. Tente novamente." }
  }

  const userId = authData.user.id

  // Cria registro na tabela consulentes
  const idade = calcularIdade(dataNascimento)
  const ehPrioridade = idade >= 60

  const { error: erroCriar } = await supabase.from("consulentes").insert({
    terreiro_id: terreiro.id,
    user_id: userId,
    nome,
    email,
    telefone,
    data_nascimento: dataNascimento,
    prioridade: ehPrioridade,
    motivo_prioridade: ehPrioridade ? "idoso" : null,
    consentimento_lgpd: true,
    consentimento_em: new Date().toISOString(),
    consentimento_nivel: "completo",
    ativo: true,
  })

  if (erroCriar) {
    return { ok: false, erro: `Erro ao criar cadastro: ${erroCriar.message}` }
  }

  // Envia e-mail de boas-vindas (não bloqueia se falhar)
  await enviarEmail({
    to: email,
    subject: "Bem-vindo(a) ao Terreiro Só Toyota 🌿",
    html: templateBoasVindas(nome),
  })

  return { ok: true, email }
}