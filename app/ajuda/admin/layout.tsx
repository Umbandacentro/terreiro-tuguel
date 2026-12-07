import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function AjudaAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?next=/ajuda/admin")
  }

  // 1. Descobre qual terreiro o usuário pertence
  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")

  if (!terreiroId) {
    redirect("/ajuda")
  }

  // 2. Checa se é admin DESSE terreiro (parâmetro "t" = terreiro_id)
  const { data: ehAdmin, error } = await supabase.rpc("is_admin", {
    t: terreiroId,
  })

  if (error) {
    console.error("[ajuda/admin] Erro ao checar admin:", error)
    redirect("/ajuda")
  }

  if (!ehAdmin) {
    redirect("/ajuda")
  }

  return <>{children}</>
}