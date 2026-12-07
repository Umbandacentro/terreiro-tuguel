import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollText } from "lucide-react"

export default async function MeusAtendimentosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, nome")
    .eq("user_id", user.id)
    .single()

  if (!consulente) {
    return (
      <div className="border rounded-lg p-12 text-center">
        <p className="text-muted-foreground">
          Você ainda não está cadastrado como consulente.
        </p>
      </div>
    )
  }

  // Busca atendimentos (RLS só deixa ver os próprios)
  const { data: atendimentos } = await supabase
    .from("atendimentos")
    .select(
      `
      id, data_hora, tags,
      entidades:entidade_id (id, nome, linha),
      gira:gira_id (id, titulo, data)
    `
    )
    .eq("consulente_id", consulente.id)
    .order("data_hora", { ascending: false })

  const total = atendimentos?.length ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Meus Atendimentos</h1>
        <p className="text-muted-foreground">
          Histórico de todas as consultas que você recebeu
        </p>
      </div>

      {total === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <ScrollText className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Você ainda não tem atendimentos registrados.
          </p>
          <p className="text-sm text-muted-foreground">
            Após sua primeira consulta, os registros aparecerão aqui.
          </p>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground">
          {total} {total === 1 ? "atendimento" : "atendimentos"}
        </div>
      )}
    </div>
  )
}