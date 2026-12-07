import { createClient } from "@/lib/supabase/server"
import { ListaReservar } from "@/components/consulente/lista-reservar"
import { um } from "@/lib/supabase/normalizar"
import { buscarEnderecoTerreiro } from "@/lib/actions/configuracoes" // 🆕 Import

export default async function ReservarPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, terreiro_id, prioridade")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!consulente) {
    return (
      <div className="border rounded-lg p-12 text-center">
        <p className="text-muted-foreground">
          Você ainda não está cadastrado como consulente.
        </p>
      </div>
    )
  }

  // Giras abertas pra reserva
  const { data: giras } = await supabase
    .from("giras")
    .select(`
      id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
      imagem_divulgacao_url, capacidade_atendimentos, orixa_id,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .in("status", ["planejada", "aberta"])
    .order("data", { ascending: true })

  // Reservas do consulente (pra saber quais já reservou)
  const { data: reservas } = await supabase
    .from("reservas")
    .select("id, numero, gira_id, status, horario")
    .eq("consulente_id", consulente.id)

  // Contagem de reservas ativas por gira
  const { data: todasReservas } = await supabase
    .from("reservas")
    .select("gira_id, status")
    .in("status", ["pendente", "confirmada"])

  // 🆕 Busca o endereço do terreiro
  const enderecoTerreiro = await buscarEnderecoTerreiro()

  // Normaliza: Supabase retorna relações como array, componentes esperam objeto
  const girasNormalizadas = (giras ?? []).map((g) => ({
    ...g,
    orixas: um(g.orixas),
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reservar</h1>
        <p className="text-muted-foreground">
          Escolha uma gira para agendar seu atendimento
        </p>
      </div>

      <ListaReservar
        consulenteId={consulente.id}
        prioridade={consulente.prioridade}
        girasIniciais={girasNormalizadas}
        minhasReservasIniciais={reservas ?? []}
        todasReservas={todasReservas ?? []}
        enderecoTerreiro={enderecoTerreiro} // 🆕 Enviando a propriedade
      />
    </div>
  )
}