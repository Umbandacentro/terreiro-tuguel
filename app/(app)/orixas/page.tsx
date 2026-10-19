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
      <div>
        <h1 className="text-3xl font-bold">Orixás</h1>
        <p className="text-muted-foreground">
          Cadastro dos orixás do terreiro
        </p>
      </div>

      <ListaOrixas orixasIniciais={orixas ?? []} />
    </div>
  )
}