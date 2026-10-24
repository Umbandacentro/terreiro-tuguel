import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User } from "lucide-react"
import { FormMeuPerfil } from "@/components/consulente/form-meu-perfil"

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
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Meu Perfil</h1>
        <p className="text-muted-foreground">
          Atualize seus dados a qualquer momento
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {consulente.nome}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <FormMeuPerfil consulente={consulente} />
        </CardContent>
      </Card>
    </div>
  )
}