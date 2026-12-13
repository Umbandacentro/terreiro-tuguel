import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect("/login")

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) redirect("/login")

  // 🆕 Busca o nome e o perfil do usuário na tabela membros
  const { data: membro } = await supabase
    .from("membros")
    .select("nome, is_admin")
    .eq("user_id", user.id)
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  const { data: config } = await supabase
    .from("configuracoes_terreiro")
    .select("cor_primaria, logo_url")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  const { data: terreiro } = await supabase
    .from("terreiros")
    .select("nome")
    .eq("id", terreiroId)
    .single()

  const corTema = config?.cor_primaria || "#d97706"
  const nomeUsuario = membro?.nome || user.email?.split('@')[0] || "Usuário"
  const perfilUsuario = membro?.is_admin ? "admin" : "membro"

  return (
    <div className="flex min-h-screen bg-background">
      {/* INJEÇÃO DA COR DO TEMA */}
      <style dangerouslySetInnerHTML={{ __html: `:root { --primary: ${corTema}; --ring: ${corTema}; --primary-foreground: #ffffff; }` }} />

      <Sidebar perfil={perfilUsuario as any} logoUrl={config?.logo_url} nomeTerreiro={terreiro?.nome} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* 🆕 Passando as props corretas para o Header */}
        <Header nome={nomeUsuario} perfil={perfilUsuario as any} />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}