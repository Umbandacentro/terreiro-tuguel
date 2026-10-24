import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"

export default async function AppLayout({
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

  const { data: membro } = await supabase
    .from("membros")
    .select("id, nome, is_admin, terreiro_id")
    .eq("user_id", user.id)
    .single()

  const perfil = membro?.is_admin
    ? "admin"
    : membro
    ? "membro"
    : "consulente"

  // 🆕 Busca o logo
  let logoUrl: string | null = null
  if (membro?.terreiro_id) {
    const { data: config } = await supabase
      .from("configuracoes_terreiro")
      .select("logo_url")
      .eq("terreiro_id", membro.terreiro_id)
      .maybeSingle()

    logoUrl = config?.logo_url ?? null
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar perfil={perfil} logoUrl={logoUrl} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header nome={membro?.nome ?? user.email ?? ""} perfil={perfil} />
        <main className="flex-1 p-3 sm:p-6 min-w-0 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}