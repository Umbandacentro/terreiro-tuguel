import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { User } from "lucide-react"

const MOTIVO_LABEL: Record<string, string> = {
  idoso: "Idoso (60+)",
  gestante: "Gestante",
  pcd: "Pessoa com Deficiência",
  outro: "Prioritário",
}

export default async function MeuPerfilPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("*")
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Meu Perfil</h1>
        <p className="text-muted-foreground">Seus dados cadastrados</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {consulente.nome}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <strong>E-mail:</strong> {consulente.email ?? "—"}
          </p>
          <p>
            <strong>Telefone:</strong> {consulente.telefone ?? "—"}
          </p>
          <p>
            <strong>Sexo:</strong> {consulente.sexo ?? "—"}
          </p>
          {consulente.prioridade && (
            <p className="flex items-center gap-2">
              <strong>Prioridade:</strong>
              <Badge className="bg-amber-500 text-white">
                ⭐ {MOTIVO_LABEL[consulente.motivo_prioridade ?? ""] ?? "Sim"}
              </Badge>
            </p>
          )}
          <p className="text-xs text-muted-foreground pt-2">
            Para alterar seus dados, entre em contato com o dirigente do
            terreiro.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}