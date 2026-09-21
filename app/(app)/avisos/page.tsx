import { createClient } from "@/lib/supabase/server"
import { ListaAvisos } from "@/components/avisos/lista-avisos"

export const metadata = {
  title: "Avisos",
}

export default async function AvisosPage() {
  const supabase = await createClient()

  const { data: avisos } = await supabase
    .from("avisos")
    .select(
      "id, titulo, mensagem, imagem_url, imagem_storage_path, ativo, data_inicio, data_fim, criado_em"
    )
    .order("data_inicio", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          📢 Avisos
        </h1>
        <p className="text-muted-foreground">
          Comunicados que aparecem como popup para quem entra no app
        </p>
      </div>

      <ListaAvisos avisosIniciais={avisos ?? []} />
    </div>
  )
}
