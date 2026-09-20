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

  // Busca a flag de orixás visíveis
  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  let orixasVisiveis = false

  if (terreiroId) {
    const { data: config } = await supabase
      .from("configuracoes_terreiro")
      .select("orixas_visiveis_logados")
      .eq("terreiro_id", terreiroId)
      .maybeSingle()

    orixasVisiveis = config?.orixas_visiveis_logados ?? false
  }

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarConsulente flags={{ orixas_visiveis_logados: orixasVisiveis }} />
      <div className="flex-1 flex flex-col">
        <Header nome={consulente.nome} perfil="consulente" />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}