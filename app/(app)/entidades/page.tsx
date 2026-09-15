import { createClient } from "@/lib/supabase/server"
import { ListaEntidades } from "@/components/entidades/lista-entidades"

export default async function EntidadesPage() {
  const supabase = await createClient()

  const { data: entidades } = await supabase
    .from("entidades")
    .select("id, nome, linha, ativo, observacoes")
    .order("nome", { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Entidades</h1>
        <p className="text-muted-foreground">
          Cadastro das entidades espirituais do terreiro
        </p>
      </div>

      <ListaEntidades entidadesIniciais={entidades ?? []} />
    </div>
  )
}