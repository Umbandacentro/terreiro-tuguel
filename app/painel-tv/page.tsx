import { createClient } from "@/lib/supabase/server"
import { buscarLogoPublico, buscarNomeTerreiro } from "@/lib/actions/terreiro"
import { buscarFilaDaGira } from "@/lib/actions/fila"
import { PainelTVClient } from "./client"
import { Flame } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function TVAutoPage() {
  const supabase = await createClient()
  const hoje = new Date().toISOString().split("T")[0]

  // Busca a gira de hoje que está aberta
  const { data: giraHoje } = await supabase
    .from("giras")
    .select("id")
    .eq("data", hoje)
    .eq("status", "aberta")
    .limit(1)
    .maybeSingle()

  // Busca logo e nome
  const [logoUrl, nomeTerreiro] = await Promise.all([
    buscarLogoPublico(),
    buscarNomeTerreiro()
  ])

  // Se achou a gira de hoje, mostra o painel DIRETO
  if (giraHoje) {
    const resposta = await buscarFilaDaGira(giraHoje.id)
    if (resposta.ok && resposta.dados) {
      return <PainelTVClient giraId={giraHoje.id} filaInicial={resposta.dados} logoUrl={logoUrl} nomeTerreiro={nomeTerreiro} />
    }
  }

  // Se não tem gira hoje, mostra a tela de descanso
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-8">
      <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 text-center space-y-6 max-w-md w-full shadow-2xl">
        <div className="bg-amber-500/10 p-4 rounded-full inline-block border-2 border-amber-500/30">
          {logoUrl ? (
            <img src={logoUrl} alt="Logo do Terreiro" className="h-24 w-24 object-contain" />
          ) : (
            <Flame className="h-16 w-16 text-amber-500" />
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-amber-500">{nomeTerreiro}</h1>
          <p className="text-zinc-300 text-lg">Nenhuma gira aberta para hoje.</p>
        </div>

        <p className="text-sm text-zinc-500 bg-zinc-950/50 p-3 rounded-lg border border-zinc-800/50">
          O painel vai atualizar automaticamente quando uma gira for criada para o dia de hoje.
        </p>
      </div>
    </div>
  )
}