import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Verifica se é membro
  const { data: membro } = await supabase
    .from("membros")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (membro) {
    redirect("/dashboard")
  }

  // Verifica se é consulente
  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (consulente) {
    redirect("/meus-atendimentos")
  }

  // Não tem perfil — volta pro login
  redirect("/login?erro=sem-perfil")
}