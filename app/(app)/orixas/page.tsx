import { createClient } from "@/lib/supabase/server"
import { ListaOrixas } from "@/components/orixas/lista-orixas"

export default async function OrixasPage() {
  const supabase = await createClient()

  const { data: orixas } = await supabase
    .from("orixas")
    .select(
      "id, nome, imagem_url, cores, contas, dia_semana, data_comemoracao_dia, data_comemoracao_mes, saudacao, descricao, ativo, ordem"
    )
    .order("nome", { ascending: true })

  return (
    <div className="space-y-6">
      

      <ListaOrixas orixasIniciais={orixas ?? []} />
    </div>
  )
}