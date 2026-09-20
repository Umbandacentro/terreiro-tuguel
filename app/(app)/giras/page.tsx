import { createClient } from "@/lib/supabase/server"
import { ListaGiras } from "@/components/giras/lista-giras"
import { um } from "@/lib/supabase/normalizar"

export default async function GirasPage() {
  const supabase = await createClient()

  const { data: giras } = await supabase
    .from("giras")
    .select(`
      id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
      capacidade_atendimentos, imagem_divulgacao_url, observacoes, orixa_id,
      linhas_dedicadas,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .order("data", { ascending: false })

  const { data: orixas } = await supabase
    .from("orixas")
    .select("id, nome")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  // Normaliza: Supabase retorna relações como array, componentes esperam objeto
  const girasNormalizadas = (giras ?? []).map((g) => ({
    ...g,
    orixas: um(g.orixas),
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Giras</h1>
        <p className="text-muted-foreground">
          Agenda de giras e eventos do terreiro
        </p>
      </div>

      <ListaGiras girasIniciais={girasNormalizadas} orixas={orixas ?? []} />
    </div>
  )
}