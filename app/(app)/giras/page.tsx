import { createClient } from "@/lib/supabase/server"
import { ListaGiras } from "@/components/giras/lista-giras"

export default async function GirasPage() {
  const supabase = await createClient()

  // Busca giras com o orixá relacionado
  const { data: giras } = await supabase
    .from("giras")
    .select(`
      id,
      titulo,
      data,
      hora_inicio,
      hora_fim,
      local,
      tipo,
      status,
      capacidade_atendimentos,
      imagem_divulgacao_url,
      observacoes,
      orixa_id,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .order("data", { ascending: false })

  // Busca orixás pro formulário
  const { data: orixas } = await supabase
    .from("orixas")
    .select("id, nome")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Giras</h1>
        <p className="text-muted-foreground">
          Agenda de giras e eventos do terreiro
        </p>
      </div>

      <ListaGiras
        girasIniciais={giras ?? []}
        orixas={orixas ?? []}
      />
    </div>
  )
}