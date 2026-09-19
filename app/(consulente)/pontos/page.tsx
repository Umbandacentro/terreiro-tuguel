import { createClient } from "@/lib/supabase/server"
import { ListaPontosReadonly } from "@/components/consulente/lista-pontos-readonly"

export default async function PontosCantadosConsulentePage() {
  const supabase = await createClient()

  const { data: pontos } = await supabase
    .from("pontos_cantados")
    .select(`
      id, titulo, letra, linha, audio_url, audio_duracao_seg, fonte_audio, ativo,
      entidades:entidade_relacionada_id (id, nome, linha)
    `)
    .eq("ativo", true)
    .order("titulo", { ascending: true })

  // Extrai linhas únicas dos pontos
  const linhasUnicas = Array.from(
    new Set(
      (pontos ?? [])
        .map((p) => p.linha)
        .filter((l): l is string => !!l && l.trim().length > 0)
    )
  ).sort()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pontos Cantados</h1>
        <p className="text-muted-foreground">
          Biblioteca de pontos do terreiro
        </p>
      </div>

      <ListaPontosReadonly
        pontosIniciais={pontos ?? []}
        linhasDisponiveis={linhasUnicas}
      />
    </div>
  )
}