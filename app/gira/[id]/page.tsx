import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DetalhesGiraPublica } from "@/components/publico/detalhes-gira-publica"

export const dynamic = "force-dynamic"

export default async function GiraPublicaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let consulenteLogado = null
  let jaTemReserva = false
  let userLogado = null

  if (user) {
    // BUSCA SE É MEMBRO
    const { data: membro, error: erroMembro } = await supabase
      .from("membros")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()

    if (membro) {
      // É MEMBRO! REDIRECIONA
      redirect(`/giras/${id}`)
    }

    // Se chegou aqui, ou não é membro, ou deu erro.
    // Se deu erro na busca, a gente mostra na tela pra descobrir.
    if (erroMembro) {
      return (
        <div className="p-10 text-center space-y-4">
          <h1 className="text-2xl font-bold text-red-500">Erro no Banco de Dados</h1>
          <p>Você está logado como: <strong>{user.email}</strong></p>
          <p>Mas deu erro ao buscar na tabela de membros:</p>
          <pre className="bg-gray-100 p-4 rounded text-left text-sm overflow-auto">{erroMembro.message}</pre>
        </div>
      )
    }

    // Busca se é consulente
    const { data: consulente } = await supabase
      .from("consulentes")
      .select("id, nome, email, telefone")
      .eq("user_id", user.id)
      .maybeSingle()

    if (consulente) {
      consulenteLogado = consulente
      const { data: reserva } = await supabase
        .from("reservas")
        .select("id")
        .eq("gira_id", id)
        .eq("consulente_id", consulente.id)
        .neq("status", "cancelada")
        .maybeSingle()
      jaTemReserva = !!reserva
    } else {
      // 🆕 Se está logado, não é membro e não é consulente, mostramos um alerta.
      return (
        <div className="p-10 text-center space-y-4">
          <h1 className="text-2xl font-bold text-amber-600">Usuário não encontrado</h1>
          <p>Você está logado como: <strong>{user.email}</strong></p>
          <p>Mas este e-mail não está cadastrado como <strong>membro</strong> nem como <strong>consulente</strong> neste terreiro.</p>
          <p>Peça ao administrador para verificar o seu cadastro.</p>
        </div>
      )
    }

    userLogado = { email: user.email ?? "" }
  }

  // Busca os dados da gira
  const { data: gira } = await supabase
    .from("giras")
    .select(`*, orixas ( id, nome, imagem_url )`)
    .eq("id", id)
    .single()

  if (!gira) {
    redirect("/")
  }

  const { count: totalReservas } = await supabase
    .from("reservas")
    .select("*", { count: "exact", head: true })
    .eq("gira_id", id)
    .neq("status", "cancelada")

  return (
    <DetalhesGiraPublica
      gira={gira}
      totalReservas={totalReservas || 0}
      consulenteLogado={consulenteLogado}
      jaTemReserva={jaTemReserva}
      userLogado={userLogado}
    />
  )
}