import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { DetalhesGiraPublica } from "@/components/publico/detalhes-gira-publica"
import { um } from "@/lib/supabase/normalizar"

export default async function GiraPublicaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ cadastro?: string }>
}) {
  const { id } = await params
  const { cadastro } = await searchParams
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

  const { count: totalReservas } = await supabase
    .from("reservas")
    .select("*", { count: "exact", head: true })
    .eq("gira_id", id)
    .neq("status", "cancelada")

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let consulenteLogado = null
  let jaTemReserva = false

  if (user) {
    const { data } = await supabase
      .from("consulentes")
      .select("id, nome, email, telefone")
      .eq("user_id", user.id)
      .maybeSingle()

    consulenteLogado = data

    if (consulenteLogado) {
      const { data: reserva } = await supabase
        .from("reservas")
        .select("numero")
        .eq("gira_id", id)
        .eq("consulente_id", consulenteLogado.id)
        .neq("status", "cancelada")
        .maybeSingle()

      jaTemReserva = !!reserva
    }
  }

  if (!user && cadastro !== "1") {
    redirect(`/login?next=/gira/${id}`)
  }

  // Normaliza: Supabase retorna relação como array, componente espera objeto
  const giraNormalizada = {
    ...gira,
    orixas: um(gira.orixas),
  }

  return (
    <DetalhesGiraPublica
      gira={giraNormalizada}
      totalReservas={totalReservas ?? 0}
      consulenteLogado={consulenteLogado}
      jaTemReserva={jaTemReserva}
      userLogado={user ? { email: user.email ?? "" } : null}
    />
  )
}