import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ListaGirasPublica } from "@/components/publico/lista-giras-publica"
import { um } from "@/lib/supabase/normalizar"

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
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
  }

  const hoje = new Date().toISOString().split("T")[0]

  const { data: girasAbertas } = await supabase
    .from("giras")
    .select(`
      id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
      imagem_divulgacao_url, capacidade_atendimentos, linhas_dedicadas,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .eq("status", "aberta")
    .gte("data", hoje)
    .order("data", { ascending: true })

  const { data: girasPassadas } = await supabase
    .from("giras")
    .select(`
      id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
      imagem_divulgacao_url, capacidade_atendimentos, linhas_dedicadas,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .in("status", ["realizada", "lotada"])
    .order("data", { ascending: false })
    .limit(10)

  // Normaliza: Supabase retorna relações como array, componentes esperam objeto
  const girasAbertasNormalizadas = (girasAbertas ?? []).map((g) => ({
    ...g,
    orixas: um(g.orixas),
  }))

  const girasPassadasNormalizadas = (girasPassadas ?? []).map((g) => ({
    ...g,
    orixas: um(g.orixas),
  }))

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 pt-2 pb-4 space-y-2">
        <div className="text-center space-y-0">
          <h1 className="text-2xl font-bold leading-tight">Terreiro</h1>
          <p className="text-xs text-muted-foreground">
            Confira as próximas giras e reserve seu atendimento
          </p>
        </div>

        <ListaGirasPublica
          girasAbertasIniciais={girasAbertasNormalizadas}
          girasPassadasIniciais={girasPassadasNormalizadas}
        />

        <div className="text-center text-xs text-muted-foreground pt-3">
          <a href="/login" className="hover:underline">
            Já tem cadastro? Faça login
          </a>
        </div>
      </div>
    </div>
  )
}