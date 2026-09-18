import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { DetalhesGiraPublica } from "@/components/publico/detalhes-gira-publica"

export default async function GiraPublicaPage({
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

  // Quantas reservas já tem
  const { count: totalReservas } = await supabase
    .from("reservas")
    .select("*", { count: "exact", head: true })
    .eq("gira_id", id)
    .neq("status", "cancelada")

  return (
    <DetalhesGiraPublica
      gira={gira}
      totalReservas={totalReservas ?? 0}
    />
  )
}