import { createClient } from "@/lib/supabase/server"
import { ListaBanhos } from "@/components/banhos/lista-banhos"

export default async function BanhosPage() {
  const supabase = await createClient()

  const { data: banhos } = await supabase
    .from("banhos")
    .select(`
      *,
      tipos_banho (nome),
      banho_elementos (
        quantidade,
        elemento_id,
        elementos (nome, categoria)
      )
    `)
    .order("nome", { ascending: true })

  const { data: tipos } = await supabase.from("tipos_banho").select("*").order("nome")
  const { data: elementos } = await supabase.from("elementos").select("*").order("nome")

  return (
    <div className="space-y-6">
      <ListaBanhos banhosIniciais={banhos ?? []} tipos={tipos ?? []} elementos={elementos ?? []} />
    </div>
  )
}