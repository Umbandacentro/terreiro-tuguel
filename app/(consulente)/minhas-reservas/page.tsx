import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CalendarCheck, CalendarDays, MapPin, Ticket } from "lucide-react"
import { BotaoCancelarReserva } from "@/components/consulente/botao-cancelar-reserva"

export default async function MinhasReservasPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!consulente) return null

  const { data: reservas } = await supabase
    .from("reservas")
    .select(
      `
      id, numero, horario, status,
      gira:gira_id (id, titulo, data, local)
    `
    )
    .eq("consulente_id", consulente.id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Minhas Reservas</h1>
        <p className="text-muted-foreground">
          Acompanhe suas senhas de atendimento
        </p>
      </div>

      {!reservas || reservas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3 bg-card">
          <CalendarCheck className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Você ainda não fez nenhuma reserva.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reservas.map((r: any) => (
            <Card key={r.id} className="overflow-hidden">
              <CardHeader className="pb-3 border-b bg-muted/30">
                <CardTitle className="text-base flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <CalendarCheck className="h-4 w-4 text-amber-600" />
                    {r.gira?.titulo ?? "Gira"}
                  </span>
                  <Badge 
                    variant={r.status === "confirmada" ? "default" : "secondary"}
                    className={r.status === "confirmada" ? "bg-green-600 hover:bg-green-600" : ""}
                  >
                    {r.status}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-3 pt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5" />
                      <span>
                        {r.gira?.data
                          ? new Date(r.gira.data + "T12:00:00").toLocaleDateString("pt-BR")
                          : "—"}
                      </span>
                    </div>
                    {r.gira?.local && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="truncate">{r.gira.local}</span>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground flex items-center justify-end gap-1 mb-0.5">
                      <Ticket className="h-3 w-3" /> Sua senha
                    </p>
                    <p className="text-3xl font-bold font-mono text-primary">
                      {r.numero?.toString().padStart(3, "0") ?? "—"}
                    </p>
                  </div>
                </div>

                <div className="rounded-md bg-amber-50 border border-amber-200 p-2.5">
                  <p className="text-xs text-amber-800 leading-tight">
                    <strong>⚠️ Importante:</strong> o atendimento segue a ordem da <strong>senha</strong>, e não um horário marcado. Chegue cedo para garantir seu lugar na fila.
                  </p>
                </div>

                <div className="border-t pt-3 flex justify-end">
                  <BotaoCancelarReserva reservaId={r.id} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}