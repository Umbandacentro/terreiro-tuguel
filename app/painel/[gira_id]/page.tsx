import { buscarFilaDaGira } from "@/lib/actions/fila"
import { buscarLogoPublico } from "@/lib/actions/terreiro" // 🆕 Import
import { PainelTVClient } from "./client"

export const dynamic = "force-dynamic"

export default async function FilaPublicaPage({ params }: { params: Promise<{ gira_id: string }> }) {
  const { gira_id } = await params
  
  const [resposta, logoUrl] = await Promise.all([
    buscarFilaDaGira(gira_id),
    buscarLogoPublico() // 🆕 Busca o logo em paralelo
  ])

  if (!resposta.ok || !resposta.dados) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
        <p className="text-xl text-red-500">Erro ao carregar a TV: {resposta.erro}</p>
      </div>
    )
  }

  return <PainelTVClient giraId={gira_id} filaInicial={resposta.dados} logoUrl={logoUrl} />
}