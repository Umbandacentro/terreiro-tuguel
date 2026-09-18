import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ListaGirasPublica } from "@/components/publico/lista-giras-publica"

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Se logado, tenta achar perfil
  if (user) {
    // Auto-vínculo via RPC (ignora RLS, vincula membros e consulentes órfãos)
    await supabase.rpc("vincular_usuario_logado")

    const { data: membro } = await supabase
      .from("membros")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()

    if (membro) redirect("/dashboard")

    const { data: consulente } = await supabase
      .from("consulentes")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle()

    if (consulente) redirect("/meus-atendimentos")

    // Logado mas sem perfil → NÃO redireciona, mostra a lista
    // (o usuário pode se cadastrar numa gira)
  }

  // Mostra lista pública (pra todos: logado sem perfil, ou não logado)
  const hoje = new Date()
  const ha30Dias = new Date()
  ha30Dias.setDate(hoje.getDate() - 30)

  const { data: giras } = await supabase
    .from("giras")
    .select(`
      id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
      imagem_divulgacao_url, capacidade_atendimentos, linhas_dedicadas,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .gte("data", ha30Dias.toISOString().split("T")[0])
    .order("data", { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="text-center space-y-2 py-8">
          <h1 className="text-4xl font-bold">Terreiro</h1>
          <p className="text-muted-foreground">
            Confira as próximas giras e reserve seu atendimento
          </p>
        </div>

        <ListaGirasPublica girasIniciais={giras ?? []} />

        <div className="text-center text-xs text-muted-foreground pt-8">
          <a href="/login" className="hover:underline">
            Já tem cadastro? Faça login
          </a>
        </div>
      </div>
    </div>
  )
}