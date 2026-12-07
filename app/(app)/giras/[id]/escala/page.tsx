import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EscalaGira } from "@/components/giras/escala-gira"

export default async function EscalaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: gira } = await supabase
    .from("giras")
    .select("id, titulo, terreiro_id, linhas_dedicadas")
    .eq("id", id)
    .single()

  if (!gira) redirect("/giras")

  // Busca os dados da escala
  const { data: escalados } = await supabase
    .from("gira_membros")
    .select(`
      id, funcao, status, cambone_de_membro_id,
      membros:membro_id (id, nome, sexo, email, telefone, pode_incorporar, pode_cambonear)
    `)
    .eq("gira_id", gira.id)
    .order("created_at", { ascending: true })

  const { data: todosMembros } = await supabase
    .from("membros")
    .select("id, nome, sexo, pode_incorporar, pode_cambonear, is_admin")
    .eq("terreiro_id", gira.terreiro_id)
    .eq("ativo", true)
    .order("nome")

  const { data: todasEntidades } = await supabase
    .from("entidades")
    .select("id, nome, linha")
    .eq("terreiro_id", gira.terreiro_id)
    .eq("ativo", true)

  const { data: membroEntidades } = await supabase
    .from("membro_entidades")
    .select("membro_id, entidade_id")

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Cabeçalho da página de Escala */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link href={`/giras/${gira.id}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-amber-600" />
              Escala da Gira
            </h1>
            <p className="text-sm text-muted-foreground">{gira.titulo}</p>
          </div>
        </div>
      </div>

      {/* Componente de Escala */}
      <div className="bg-white p-4 sm:p-6 rounded-lg border shadow-sm">
        <EscalaGira
          giraId={gira.id}
          escaladosIniciais={escalados as any || []}
          todosMembros={todosMembros || []}
          linhasDedicadas={gira.linhas_dedicadas || []}
          todasEntidades={todasEntidades || []}
          membroEntidades={membroEntidades || []}
        />
      </div>
    </div>
  )
}