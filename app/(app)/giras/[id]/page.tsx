import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { DetalhesGira } from "@/components/giras/detalhes-gira"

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

  // Reservas
  const { data: reservas } = await supabase
    .from("reservas")
    .select(`
      id, numero, horario, status, observacoes,
      consulentes:consulente_id (id, nome, sexo, telefone, email)
    `)
    .eq("gira_id", id)
    .order("numero", { ascending: true })

  // Consulentes ativos do terreiro
  const { data: todosConsulentes } = await supabase
    .from("consulentes")
    .select("id, nome, sexo, telefone, email")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  return (
    <DetalhesGira
      gira={gira}
      escaladosIniciais={escalados ?? []}
      todosMembros={todosMembros ?? []}
      orixas={orixas ?? []}
      reservasIniciais={reservas ?? []}
      todosConsulentes={todosConsulentes ?? []}
    />
  )
}