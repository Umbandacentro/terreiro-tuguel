import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ToggleOrixas } from "@/components/configuracoes/toggle-orixas"
import { SecaoSobre } from "@/components/configuracoes/secao-sobre"

export default async function ConfiguracoesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) redirect("/dashboard")

  const { data: ehAdmin } = await supabase.rpc("is_admin", { t: terreiroId })
  if (!ehAdmin) redirect("/dashboard")

  const { data: config } = await supabase
    .from("configuracoes_terreiro")
    .select("orixas_visiveis_logados, logo_url")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  const { data: sobre } = await supabase
    .from("sobre_terreiro")
    .select("titulo, historia, imagem_url, imagem_storage_path")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">Configurações</h1>
        <p className="text-muted-foreground">
          Ajustes gerais do terreiro no app
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Visibilidade
        </h2>

        <ToggleOrixas inicial={config?.orixas_visiveis_logados ?? false} />
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Sobre o Terreiro
        </h2>

        <SecaoSobre
          inicial={sobre ?? null}
          logoInicial={config?.logo_url ?? null}
        />
      </div>
    </div>
  )
}