import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ToggleOrixas } from "@/components/configuracoes/toggle-orixas"
import { SecaoSobre } from "@/components/configuracoes/secao-sobre"
import { FormEnderecoTerreiro } from "@/components/configuracoes/form-endereco-terreiro"
import { FormNomeTerreiro } from "@/components/configuracoes/form-nome-terreiro"
import { FormCorTerreiro } from "@/components/configuracoes/form-cor-terreiro" // <-- NOVO IMPORT
import { Card, CardContent } from "@/components/ui/card"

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

  // Busca o nome do terreiro na tabela terreiros
  const { data: terreiro } = await supabase
    .from("terreiros")
    .select("nome")
    .eq("id", terreiroId)
    .single()

  // Busca as configurações (Incluindo a COR agora)
  const { data: config } = await supabase
    .from("configuracoes_terreiro")
    .select("orixas_visiveis_logados, logo_url, cep, logradouro, numero, bairro, cidade, estado, cor_primaria")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  const { data: sobre } = await supabase
    .from("sobre_terreiro")
    .select("titulo, historia, imagem_url, imagem_storage_path")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">Configurações</h1>
        <p className="text-muted-foreground">
          Ajustes gerais do terreiro no app
        </p>
      </div>

      {/* NOME DO TERREIRO */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Nome do Terreiro
        </h2>
        
        <Card>
          <CardContent className="pt-6">
            <FormNomeTerreiro inicial={terreiro?.nome ?? ""} />
          </CardContent>
        </Card>
      </div>

      {/* 🆕 IDENTIDADE VISUAL (COR) */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Identidade Visual
        </h2>
        
        <Card>
          <CardContent className="pt-6">
            <FormCorTerreiro inicial={config?.cor_primaria ?? "#d97706"} />
          </CardContent>
        </Card>
      </div>

      {/* VISIBILIDADE */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Visibilidade
        </h2>

        <ToggleOrixas inicial={config?.orixas_visiveis_logados ?? false} />
      </div>

      {/* ENDEREÇO DO TERREIRO */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Endereço do Terreiro
        </h2>
        
        <Card>
          <CardContent className="pt-6">
            <FormEnderecoTerreiro 
              inicial={{
                cep: config?.cep ?? "",
                logradouro: config?.logradouro ?? "",
                numero: config?.numero ?? "",
                bairro: config?.bairro ?? "",
                cidade: config?.cidade ?? "",
                estado: config?.estado ?? "",
              }}
            />
          </CardContent>
        </Card>
      </div>

      {/* SOBRE O TERREIRO */}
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