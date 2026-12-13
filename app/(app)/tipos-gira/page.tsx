import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ListaTiposGira } from "@/components/tipos-gira/lista-tipos"

export default async function TiposGiraPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: membro } = await supabase.from("membros").select("terreiro_id, is_admin").eq("user_id", user.id).single()
  if (!membro?.is_admin) redirect("/dashboard")

  const { data: tipos } = await supabase
    .from("tipos_gira")
    .select("*")
    .eq("terreiro_id", membro.terreiro_id)
    .order("nome")

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <ListaTiposGira tiposIniciais={tipos ?? []} />
    </div>
  )
}