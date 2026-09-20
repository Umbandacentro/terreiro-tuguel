import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { DetalhesGira } from "@/components/giras/detalhes-gira"
import { um } from "@/lib/supabase/normalizar"

export default async function GiraDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: gira } = await supabase
    .from("giras")
    .select(`
      id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
      capacidade_atendimentos, imagem_divulgacao_url, observacoes, orixa_id,
      linhas_dedicadas,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .eq("id", id)
    .single()

  if (!gira) {
    notFound()
  }

  const { data: escalados } = await supabase
    .from("gira_membros")
    .select(`
      id, funcao, status,
      membros:membro_id (id, nome, sexo, email, telefone, pode_incorporar, pode_cambonear)
    `)
    .eq("gira_id", id)
    .order("created_at", { ascending: true })

  const { data: todosMembros } = await supabase
    .from("membros")
    .select("id, nome, sexo, pode_incorporar, pode_cambonear, is_admin")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  const { data: orixas } = await supabase
    .from("orixas")
    .select("id, nome")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  const { data: reservas } = await supabase
    .from("reservas")
    .select(`
      id, numero, horario, status, observacoes,
      consulentes:consulente_id (id, nome, sexo, telefone, email, prioridade, motivo_prioridade, consentimento_nivel)
    `)
    .eq("gira_id", id)
    .order("numero", { ascending: true })

  const { data: todosConsulentes } = await supabase
    .from("consulentes")
    .select("id, nome, sexo, telefone, email, prioridade, motivo_prioridade, consentimento_nivel")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  const { data: atendimentos } = await supabase
    .from("atendimentos")
    .select(`
      id, data_hora, texto_atual, orientacoes_atual, tags, concluido, concluido_em,
      consulente:consulente_id (id, nome),
      medium:medium_id (id, nome),
      entidade:entidade_id (id, nome, linha),
      cambone:cambone_id (id, nome)
    `)
    .eq("gira_id", id)
    .order("data_hora", { ascending: false })

  const { data: entidades } = await supabase
    .from("entidades")
    .select("id, nome, linha")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  const { data: membroEntidades } = await supabase
    .from("membro_entidades")
    .select("membro_id, entidade_id")

  // Normaliza: Supabase retorna relações como array, componentes esperam objeto
  const giraNormalizada = {
    ...gira,
    orixas: um(gira.orixas),
  }

  const escaladosNormalizados = (escalados ?? []).map((e) => ({
    ...e,
    membros: um(e.membros),
  }))

  const reservasNormalizadas = (reservas ?? []).map((r) => ({
    ...r,
    consulentes: um(r.consulentes),
  }))

  const atendimentosNormalizados = (atendimentos ?? []).map((a) => ({
    ...a,
    consulente: um(a.consulente),
    medium: um(a.medium),
    entidade: um(a.entidade),
    cambone: um(a.cambone),
  }))

  return (
    <DetalhesGira
      gira={giraNormalizada}
      escaladosIniciais={escaladosNormalizados}
      todosMembros={todosMembros ?? []}
      orixas={orixas ?? []}
      reservasIniciais={reservasNormalizadas}
      todosConsulentes={todosConsulentes ?? []}
      atendimentosIniciais={atendimentosNormalizados}
      todasEntidades={entidades ?? []}
      membroEntidades={membroEntidades ?? []}
    />
  )
}