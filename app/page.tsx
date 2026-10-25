import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ListaGirasPublica } from "@/components/publico/lista-giras-publica"
import { um } from "@/lib/supabase/normalizar"
import { Flame } from "lucide-react"
import { buscarLogoPublico } from "@/lib/actions/terreiro"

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
  const logoUrl = await buscarLogoPublico()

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
      <div className="max-w-5xl mx-auto px-4 pt-3 pb-4 space-y-4">
        
        {/* 🆕 Header: Esquerda (Logo+Nome) e Direita (Botão) */}
        <div className="flex items-center justify-between gap-2 pb-1">
          
          {/* Lado Esquerdo */}
          <div className="flex items-center gap-2 min-w-0">
            {logoUrl && (
              <img
                src={logoUrl}
                alt="Logo do terreiro"
                className="h-8 w-8 sm:h-10 sm:w-10 object-contain drop-shadow-sm shrink-0"
              />
            )}
            <h1 className="text-lg sm:text-2xl font-bold leading-tight text-zinc-900 truncate">
              Terreiro Só Toyota
            </h1>
          </div>

          {/* Lado Direito (Botão) */}
          <Link
            href="/sobre"
            className="group flex items-center justify-center gap-1.5 rounded-full border border-amber-300 bg-amber-50/50 px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-amber-900 shadow-sm transition-all hover:border-amber-500 hover:bg-amber-100 hover:scale-105 shrink-0"
          >
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="h-4 w-4 sm:h-5 sm:w-5 rounded-full object-cover bg-white border border-amber-200" />
            ) : (
              <div className="rounded-full bg-amber-500 p-0.5 sm:p-1"><Flame className="h-3 w-3 text-white" /></div>
            )}
            
            <span>Conheça a Casa</span>
            
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="h-4 w-4 sm:h-5 sm:w-5 rounded-full object-cover bg-white border border-amber-200 group-hover:rotate-12 transition-transform" />
            ) : (
              <div className="rounded-full bg-amber-500 p-0.5 sm:p-1"><Flame className="h-3 w-3 text-white" /></div>
            )}
          </Link>
        </div>

        {/* Lista de Giras */}
        <ListaGirasPublica
          girasAbertasIniciais={girasAbertasNormalizadas}
          girasPassadasIniciais={girasPassadasNormalizadas}
        />

        <div className="text-center text-xs text-muted-foreground pt-2">
          <a href="/login" className="hover:underline">
            Já tem cadastro? Faça login
          </a>
        </div>
      </div>
    </div>
  )
}