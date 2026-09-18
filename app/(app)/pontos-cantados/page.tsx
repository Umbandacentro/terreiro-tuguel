import { createClient } from "@/lib/supabase/server"
import { ListaPontos } from "@/components/pontos-cantados/lista-pontos"

export default async function PontosCantadosPage() {
  const supabase = await createClient()

  const { data: pontos } = await supabase
    .from("pontos_cantados")
    .select(`
      id, titulo, letra, linha, audio_url, audio_duracao_seg, ativo,
      entidades:entidade_relacionada_id (id, nome, linha)
    `)
    .order("titulo", { ascending: true })

  const { data: entidades } = await supabase
    .from("entidades")
    .select("id, nome, linha")
    .eq("ativo", true)
    .order("nome", { ascending: true })

  // Extrai linhas únicas das entidades já cadastradas
  const linhasUnicas = Array.from(
    new Set(
      (entidades ?? [])
        .map((e) => e.linha)
        .filter((l): l is string => !!l && l.trim().length > 0)
    )
  ).sort()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pontos Cantados</h1>
        <p className="text-muted-foreground">
          Biblioteca de pontos e letras do terreiro
        </p>
      </div>

      <ListaPontos
        pontosIniciais={pontos ?? []}
        entidades={entidades ?? []}
        linhasDisponiveis={linhasUnicas}
      />
    </div>
  )
}