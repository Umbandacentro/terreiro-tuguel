import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarPlus } from "lucide-react"

export default async function ReservarPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, terreiro_id")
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

  // Busca giras abertas
  const { data: giras } = await supabase
    .from("giras")
    .select(
      "id, titulo, data, hora_inicio, hora_fim, local, tipo, status, imagem_divulgacao_url, capacidade_atendimentos"
    )
    .in("status", ["planejada", "aberta"])
    .gte("data", new Date().toISOString().split("T")[0])
    .order("data", { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reservar</h1>
        <p className="text-muted-foreground">
          Escolha uma gira para agendar seu atendimento
        </p>
      </div>

      {!giras || giras.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <CalendarPlus className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Nenhuma gira com reservas abertas no momento.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {giras.map((g) => (
            <Card key={g.id}>
              <CardHeader>
                <CardTitle>{g.titulo}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <p>
                  {new Date(g.data).toLocaleDateString("pt-BR")} às{" "}
                  {g.hora_inicio.substring(0, 5)}
                </p>
                {g.local && <p>Local: {g.local}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}