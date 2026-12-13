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

  const { data: membro } = await supabase
    .from("membros").select("nome, is_admin").eq("user_id", user.id).eq("terreiro_id", terreiroId).maybeSingle()

  const { data: config } = await supabase
    .from("configuracoes_terreiro").select("cor_primaria, cor_menu, cor_fundo, logo_url").eq("terreiro_id", terreiroId).maybeSingle()

  const { data: terreiro } = await supabase
    .from("terreiros").select("nome").eq("id", terreiroId).single()

  const corTema = config?.cor_primaria || "#d97706"
  const corMenu = config?.cor_menu || ""
  const corFundo = config?.cor_fundo || "#fffbeb" // O creme/amarelo atual como padrão
  
  function isLightColor(hex: string) {
    if (!hex) return true;
    const c = hex.substring(1);
    const rgb = parseInt(c, 16); 
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luma > 128;
  }

  const menuTextClass = corMenu ? (isLightColor(corMenu) ? "text-black" : "text-white") : "text-primary";
  const menuHoverClass = corMenu ? (isLightColor(corMenu) ? "hover:bg-black/10" : "hover:bg-white/10") : "hover:bg-primary/10";

  const nomeUsuario = membro?.nome || user.email?.split('@')[0] || "Usuário"
  const perfilUsuario = membro?.is_admin ? "admin" : "membro"

  return (
    <div className="flex min-h-screen bg-background transition-colors duration-300">
      <style dangerouslySetInnerHTML={{ __html: `
        :root { 
          --primary: ${corTema}; 
          --ring: ${corTema}; 
          --primary-foreground: #ffffff;
          --background: ${corFundo};
        } 
      `}} />

      <Sidebar 
        perfil={perfilUsuario as any} 
        logoUrl={config?.logo_url} 
        nomeTerreiro={terreiro?.nome} 
        corMenu={corMenu}
        menuTextClass={menuTextClass}
        menuHoverClass={menuHoverClass}
      />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header 
          nome={nomeUsuario} 
          perfil={perfilUsuario as any} 
          corMenu={corMenu}
          menuTextClass={menuTextClass}
        />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}