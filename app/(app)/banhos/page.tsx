import { createClient } from "@/lib/supabase/server"
import { ListaBanhos } from "@/components/banhos/lista-banhos"

export default async function BanhosPage() {
  const supabase = await createClient()

  // 1. Busca o ID do terreiro
  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")

  // 2. Verifica se o usuário logado é Admin deste terreiro
  const { data: isAdmin } = await supabase.rpc("is_admin", { t: terreiroId })

  // 3. Busca os banhos com seus relacionamentos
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
      {/* 4. Passa a permissão isAdmin para o componente */}
      <ListaBanhos 
        banhosIniciais={banhos ?? []} 
        tipos={tipos ?? []} 
        elementos={elementos ?? []} 
        isAdmin={isAdmin === true} 
      />
    </div>
  )
}