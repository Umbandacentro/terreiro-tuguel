import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

export default async function AjudaCamboneLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login?next=/ajuda/cambone")
  }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")

  if (!terreiroId) {
    redirect("/ajuda")
  }

  const { data: ehMembro, error } = await supabase.rpc("is_membro", {
    t: terreiroId,
  })

  if (error) {
    console.error("[ajuda/cambone] Erro ao checar membro:", error)
    redirect("/ajuda")
  }

  if (!ehMembro) {
    redirect("/ajuda")
  }

  return <>{children}</>
}