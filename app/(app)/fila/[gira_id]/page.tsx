import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { FilaAdminClient } from "./client"
import { buscarFilaDaGira } from "@/lib/actions/fila"

export default async function FilaPage({ params }: { params: Promise<{ gira_id: string }> }) {
  const { gira_id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // Busca a fila (a action já faz a verificação por trás)
  const resposta = await buscarFilaDaGira(gira_id)

  // Se der erro, mostra na tela para sabermos o motivo
  if (!resposta.ok || !resposta.dados) {
    return (
      <div className="p-8 text-center space-y-4 max-w-lg mx-auto mt-10 border rounded-lg bg-red-50">
        <h1 className="text-xl font-bold text-red-600">Ops, não foi possível abrir a fila</h1>
        <p className="text-red-700 font-medium">{resposta.erro}</p>
        
        {/* Mostra o ID que veio da URL (para debug) */}
        <div className="bg-white p-3 rounded border text-sm text-left">
          <p><strong>ID recebido da URL:</strong> {gira_id || "VAZIO"}</p>
        </div>

        <a href="/giras" className="inline-block mt-4 text-blue-600 hover:underline font-medium">
          Voltar para a lista de Giras
        </a>
      </div>
    )
  }

  return <FilaAdminClient giraId={gira_id} filaInicial={resposta.dados} />
}