import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Sun } from "lucide-react"

export const metadata = {
  title: "Orixás",
}

export default async function OrixasConsulentePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) redirect("/meus-atendimentos")

  // Checa a flag antes de mostrar
  const { data: config } = await supabase
    .from("configuracoes_terreiro")
    .select("orixas_visiveis_logados")
    .eq("terreiro_id", terreiroId)
    .maybeSingle()

  if (!config?.orixas_visiveis_logados) {
    redirect("/meus-atendimentos")
  }

  // A policy RLS já garante que só vem o que ele pode ver
  const { data: orixas } = await supabase
    .from("orixas")
    .select("id, nome, imagem_url, cores, descricao")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Sun className="h-7 w-7 text-amber-600" />
          Orixás
        </h1>
        <p className="text-muted-foreground">
          Orixás do nosso terreiro
        </p>
      </div>

      {!orixas || orixas.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">
              Nenhum orixá cadastrado ainda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {orixas.map((o) => (
            <Card key={o.id} className="overflow-hidden">
              {o.imagem_url && (
                <div className="aspect-square bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={o.imagem_url}
                    alt={o.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardContent className="p-4 space-y-2">
                <h3 className="font-semibold text-lg">{o.nome}</h3>
                {o.descricao && (
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {o.descricao}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}