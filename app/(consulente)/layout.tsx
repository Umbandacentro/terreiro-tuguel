import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { SidebarConsulente } from "@/components/sidebar-consulente"
import { Header } from "@/components/header"

export default async function ConsulenteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, nome")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!consulente) {
    redirect("/dashboard")
  }

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarConsulente />
      <div className="flex-1 flex flex-col">
        <Header nome={consulente.nome} perfil="consulente" />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}