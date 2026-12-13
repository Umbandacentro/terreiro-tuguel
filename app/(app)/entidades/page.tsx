import { createClient } from "@/lib/supabase/server"
import { ListaEntidades } from "@/components/entidades/lista-entidades"

export default async function EntidadesPage() {
  const supabase = await createClient()

  const { data: entidades } = await supabase
    .from("entidades")
    .select("id, nome, linha, ativo, observacoes")
    .order("nome", { ascending: true })

  return (
    <div className="space-y-6">
      

      <ListaEntidades entidadesIniciais={entidades ?? []} />
    </div>
  )
}