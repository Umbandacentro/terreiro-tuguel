import { buscarFilaDaGira } from "@/lib/actions/fila"
import { PainelTVClient } from "./client"

export const dynamic = "force-dynamic"

export default async function FilaPublicaPage({ params }: { params: Promise<{ gira_id: string }> }) {
  const { gira_id } = await params
  const resposta = await buscarFilaDaGira(gira_id)

  if (!resposta.ok || !resposta.dados) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
        <p className="text-xl text-red-500">Erro ao carregar a TV: {resposta.erro}</p>
      </div>
    )
  }

  // 🆕 URL FIXA DO SEU LOGO PARA TESTE
  const logoUrl = "https://mtwgipqmpqmagptbtphd.supabase.co/storage/v1/object/public/imagens/sobre/955098af-5d53-4d37-8ed1-cb38c7a78aa9/a51482a1-d7f8-4a03-bc6d-0bed053b0557.png"

  return <PainelTVClient giraId={gira_id} filaInicial={resposta.dados} logoUrl={logoUrl} />
}