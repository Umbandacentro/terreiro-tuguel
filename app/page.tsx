import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ListaGirasPublica } from "@/components/publico/lista-giras-publica"
import { um } from "@/lib/supabase/normalizar"
import { Flame } from "lucide-react"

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

    if (consulente) redirect("/inicio")
  }

  const hoje = new Date().toISOString().split("T")[0]

  // 🆕 Busca logo público
  const { data: terreiro } = await supabase
    .from("terreiros")
    .select("id")
    .limit(1)
    .maybeSingle()

  let logoUrl: string | null = null
  if (terreiro) {
    const { data: config } = await supabase
      .from("configuracoes_terreiro")
      .select("logo_url")
      .eq("terreiro_id", terreiro.id)
      .maybeSingle()

    logoUrl = config?.logo_url ?? null
  }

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
      <div className="max-w-5xl mx-auto px-4 pt-3 pb-4 space-y-3">
        {/* 🆕 Logo + Título */}
        <div className="flex flex-col items-center gap-2 pt-2">
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Logo do terreiro"
              className="h-20 w-20 object-contain"
            />
          )}
          <h1 className="text-2xl font-bold leading-tight">Terreiro</h1>
        </div>

        {/* Botão grande "Conheça a Casa" */}
        <Link
          href="/sobre"
          className="group flex items-center justify-center gap-3 mx-auto max-w-md rounded-xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-amber-100/50 px-5 py-3 text-base font-semibold text-amber-900 shadow-sm transition-all hover:border-amber-500 hover:shadow-md hover:scale-[1.02]"
        >
          <div className="rounded-full bg-amber-500 p-2 shadow-sm group-hover:bg-amber-600 transition-colors">
            <Flame className="h-5 w-5 text-white" />
          </div>
          <span>Conheça a Casa</span>
          <span className="text-amber-600 group-hover:translate-x-1 transition-transform">
            →
          </span>
        </Link>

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