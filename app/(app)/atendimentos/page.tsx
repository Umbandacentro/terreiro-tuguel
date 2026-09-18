import { createClient } from "@/lib/supabase/server"
import { ListaAtendimentos } from "@/components/atendimentos/lista-atendimentos"

export default async function AtendimentosPage() {
  const supabase = await createClient()

  const { data: atendimentos } = await supabase
    .from("atendimentos")
    .select(`
      id, data_hora, texto_atual, orientacoes_atual, tags, concluido, concluido_em,
      consulente:consulente_id (id, nome),
      medium:medium_id (id, nome),
      entidade:entidade_id (id, nome, linha),
      cambone:cambone_id (id, nome),
      gira:gira_id (id, titulo, data)
    `)
    .order("data_hora", { ascending: false })
    .limit(500)

  const { data: giras } = await supabase
    .from("giras")
    .select("id, titulo, data")
    .order("data", { ascending: false })
    .limit(50)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Atendimentos</h1>
        <p className="text-muted-foreground">
          Histórico completo de atendimentos do terreiro
        </p>
      </div>

      <ListaAtendimentos
        atendimentosIniciais={atendimentos ?? []}
        giras={giras ?? []}
      />
    </div>
  )
}