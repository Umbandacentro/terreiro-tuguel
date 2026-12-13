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
      

      <ListaAvisos avisosIniciais={avisos ?? []} />
    </div>
  )
}
