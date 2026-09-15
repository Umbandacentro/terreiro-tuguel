import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarCheck } from "lucide-react"

export default async function MinhasReservasPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!consulente) {
    return null
  }

  const { data: reservas } = await supabase
    .from("reservas")
    .select(
      `
      id, numero, horario, status,
      gira:gira_id (id, titulo, data, hora_inicio, local)
    `
    )
    .eq("consulente_id", consulente.id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Minhas Reservas</h1>
        <p className="text-muted-foreground">
          Acompanhe suas reservas para as giras
        </p>
      </div>

      {!reservas || reservas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <CalendarCheck className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Você ainda não fez nenhuma reserva.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reservas.map((r: any) => (
            <Card key={r.id}>
              <CardHeader>
                <CardTitle className="text-base">
                  Reserva nº {r.numero?.toString().padStart(3, "0") ?? "—"}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <p>Gira: {r.gira?.titulo ?? "—"}</p>
                <p>Status: {r.status}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}