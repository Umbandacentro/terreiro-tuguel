"use server"

import { createClient } from "@/lib/supabase/server"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

// ============================================================
// TIPOS
// ============================================================
export type ItemFila = {
  id: string
  numero: number
  consulente_nome: string
  consulente_id?: string | null
  prioridade: boolean
  motivo_prioridade: string | null
  status: string
  chamado_em: string | null
  atendido_em: string | null
  entidade_nome: string | null
  observacoes_fila: string | null
  membro_atendente_id?: string | null
  membro_nome?: string | null
  entidade_vinculada_id?: string | null
  entidade_vinculada_nome?: string | null
}

export type MediumStatus = {
  id: string
  nome: string
  entidade_nome: string | null
  atendimento_atual: ItemFila | null
}

export type FilaCompleta = {
  gira: {
    id: string
    titulo: string
    data: string
    status: string
    modo_fila: string
    capacidade_atendimentos: number | null
  }
  atendendoAgora: ItemFila[]
  saguao: ItemFila[]
  proximos: ItemFila[]
  atendidos: ItemFila[]
  total_na_fila: number
  mediuns: MediumStatus[]
}

// ============================================================
// 1. BUSCAR FILA COMPLETA
// ============================================================
export async function buscarFilaDaGira(gira_id: string): Promise<{ ok: boolean; erro?: string; dados?: FilaCompleta }> {
  try {
    if (!gira_id) return { ok: false, erro: "ID da gira está vazio" }
    const supabaseAdmin = await createClient()

    const { data: gira, error: erroGira } = await supabaseAdmin
      .from("giras")
      .select("id, titulo, data, status, modo_fila, capacidade_atendimentos, terreiro_id")
      .eq("id", gira_id)
      .maybeSingle()

    if (erroGira) return { ok: false, erro: `Erro no banco: ${erroGira.message}` }
    if (!gira) return { ok: false, erro: `A gira não existe.` }

    // Busca reservas
    const { data: reservas, error: erroReservas } = await supabaseAdmin
      .from("reservas")
      .select(`
        id, numero, status, chamado_em, atendido_em, observacoes_fila, pulou, membro_atendente_id,
        consulentes ( id, nome, prioridade, motivo_prioridade ),
        entidades ( nome ),
        membros:membro_atendente_id ( nome )
      `)
      .eq("gira_id", gira_id)
      .in("status", ["confirmada", "atendeu"])
      .eq("pulou", false)
      .order("numero", { ascending: true })

    if (erroReservas) return { ok: false, erro: `Erro nas reservas: ${erroReservas.message}` }

    const membrosIds = reservas?.filter(r => r.membro_atendente_id).map(r => r.membro_atendente_id)
    let vinculos: Record<string, { id: string, nome: string }> = {}

    if (membrosIds && membrosIds.length > 0) {
      const { data: me } = await supabaseAdmin.from("membro_entidades").select("membro_id, entidades ( id, nome )").in("membro_id", membrosIds)
      me?.forEach((v: any) => { vinculos[v.membro_id] = Array.isArray(v.entidades) ? v.entidades[0] : v.entidades })
    }

    const listaFormatada: ItemFila[] = (reservas || []).map((r: any) => {
      const c = Array.isArray(r.consulentes) ? r.consulentes[0] : r.consulentes
      const e = Array.isArray(r.entidades) ? r.entidades[0] : r.entidades
      const m = Array.isArray(r.membros) ? r.membros[0] : r.membros
      const entVinc = r.membro_atendente_id ? vinculos[r.membro_atendente_id] : null

      const nomeMediunFormatado = m?.nome ? (entVinc?.nome ? `${m.nome} (${entVinc.nome})` : m.nome) : null

      return {
        id: r.id, numero: r.numero, consulente_nome: c?.nome || "Desconhecido", consulente_id: c?.id || null,
        prioridade: c?.prioridade || false, motivo_prioridade: c?.motivo_prioridade || null, status: r.status,
        chamado_em: r.chamado_em, atendido_em: r.atendido_em, entidade_nome: e?.nome || null,
        observacoes_fila: r.observacoes_fila, membro_atendente_id: r.membro_atendente_id,
        membro_nome: nomeMediunFormatado, entidade_vinculada_id: entVinc?.id || null, entidade_vinculada_nome: entVinc?.nome || null,
      }
    })

    const atendidos = listaFormatada.filter((r) => r.status === "atendeu").sort((a, b) => new Date(b.atendido_em || 0).getTime() - new Date(a.atendido_em || 0).getTime())
    const emAberto = listaFormatada.filter((r) => r.status === "confirmada")
    
    const atendendoAgora = emAberto.filter((r) => !!r.membro_atendente_id)
    const saguao = emAberto.filter((r) => !r.membro_atendente_id && r.chamado_em)
    const proximos = emAberto.filter((r) => !r.chamado_em)

    // Busca TODOS os médiuns do terreiro
    const { data: membrosData } = await supabaseAdmin
      .from("membros")
      .select("id, nome")
      .eq("terreiro_id", gira.terreiro_id)
      .eq("pode_incorporar", true)
      .eq("ativo", true)
      .order("nome")

    const { data: vinculosData } = await supabaseAdmin
      .from("membro_entidades")
      .select("membro_id, entidades ( nome )")

    const mediuns: MediumStatus[] = (membrosData || []).map(m => {
      const vinculo = vinculosData?.find(v => v.membro_id === m.id)
      const entNome = vinculo?.entidades ? (Array.isArray(vinculo.entidades) ? vinculo.entidades[0]?.nome : (vinculo.entidades as any)?.nome) : null
      const atendimentoAtual = atendendoAgora.find(a => a.membro_atendente_id === m.id) || null

      return { id: m.id, nome: m.nome, entidade_nome: entNome, atendimento_atual: atendimentoAtual }
    })

    return {
      ok: true,
      dados: { gira, atendendoAgora, saguao, proximos, atendidos, total_na_fila: emAberto.length, mediuns },
    }
  } catch (err: any) {
    return { ok: false, erro: `Erro inesperado: ${err.message}` }
  }
}

// ============================================================
// 2. CHAMAR PARA O SAGUÃO
// ============================================================
export async function chamarParaSaguao(gira_id: string, quantidade: number): Promise<{ ok: boolean; erro?: string }> {
  try {
    const supabaseAdmin = await createClient()
    const { data: gira } = await supabaseAdmin.from("giras").select("id, modo_fila").eq("id", gira_id).single()
    if (!gira) return { ok: false, erro: "Gira não encontrada" }

    const { data: reservas } = await supabaseAdmin
      .from("reservas")
      .select(`id, numero, consulentes ( prioridade )`)
      .eq("gira_id", gira_id)
      .eq("status", "confirmada")
      .is("chamado_em", null)
      .eq("pulou", false)
      .order("numero", { ascending: true })
      .limit(quantidade)

    if (!reservas || reservas.length === 0) return { ok: false, erro: "Não há mais ninguém na fila" }

    let paraChamar = reservas
    if (gira.modo_fila === "unica") {
      paraChamar = [...reservas].sort((a: any, b: any) => {
        const pa = (Array.isArray(a.consulentes) ? a.consulentes[0] : a.consulentes)?.prioridade ? 1 : 0
        const pb = (Array.isArray(b.consulentes) ? b.consulentes[0] : b.consulentes)?.prioridade ? 1 : 0
        return pb - pa
      })
    }

    const agora = new Date().toISOString()
    const ids = paraChamar.map(r => r.id)

    const { error } = await supabaseAdmin.from("reservas").update({ chamado_em: agora }).in("id", ids)
    if (error) return { ok: false, erro: "Erro ao chamar no banco" }

    revalidatePath(`/fila/${gira_id}`)
    revalidatePath(`/painel/${gira_id}`)
    return { ok: true }
  } catch (err) {
    return { ok: false, erro: "Erro inesperado" }
  }
}

// ============================================================
// 3. ENCAMINHAR PARA O MÉDIUM
// ============================================================
export async function encaminharParaMedium(reserva_id: string, gira_id: string, membro_id: string): Promise<{ ok: boolean; erro?: string }> {
  try {
    const supabaseAdmin = await createClient()
    
    const { error } = await supabaseAdmin.from("reservas").update({
      membro_atendente_id: membro_id,
      chamado_em: new Date().toISOString()
    }).eq("id", reserva_id)

    if (error) return { ok: false, erro: "Erro ao encaminhar no banco" }

    revalidatePath(`/fila/${gira_id}`)
    revalidatePath(`/painel/${gira_id}`)
    return { ok: true }
  } catch (err) {
    return { ok: false, erro: "Erro inesperado" }
  }
}

// ============================================================
// 4. FINALIZAR ATENDIMENTO
// ============================================================
export async function finalizarAtendimento(
  reserva_id: string, 
  gira_id: string, 
  entidade_id: string | null,
  observacoes: string | null
): Promise<{ ok: boolean; erro?: string }> {
  try {
    const supabaseAdmin = await createClient()

    const { data: reserva } = await supabaseAdmin
      .from("reservas")
      .select("chamado_em")
      .eq("id", reserva_id)
      .single()

    let duracaoMinutos = null
    if (reserva?.chamado_em) {
      const diffMs = new Date().getTime() - new Date(reserva.chamado_em).getTime()
      duracaoMinutos = Math.round(diffMs / 1000 / 60)
    }

    const { error } = await supabaseAdmin
      .from("reservas")
      .update({
        status: "atendeu",
        atendido_em: new Date().toISOString(),
        entidade_id: entidade_id || null,
        observacoes_fila: observacoes || null,
        duracao_minutos: duracaoMinutos,
      })
      .eq("id", reserva_id)

    if (error) return { ok: false, erro: "Erro ao finalizar no banco" }

    revalidatePath(`/fila/${gira_id}`)
    revalidatePath(`/painel/${gira_id}`)
    return { ok: true }
  } catch (err) {
    return { ok: false, erro: "Erro inesperado" }
  }
}

// ============================================================
// 5. PULAR CHAMADA
// ============================================================
export async function pularChamada(reserva_id: string, gira_id: string): Promise<{ ok: boolean; erro?: string }> {
  try {
    const supabaseAdmin = await createClient()

    const { error } = await supabaseAdmin.from("reservas").update({
      pulou: true, 
      chamado_em: null, 
      membro_atendente_id: null
    }).eq("id", reserva_id)

    if (error) return { ok: false, erro: "Erro ao pular no banco" }

    revalidatePath(`/fila/${gira_id}`)
    revalidatePath(`/painel/${gira_id}`)
    return { ok: true }
  } catch (err) {
    return { ok: false, erro: "Erro inesperado" }
  }
}