import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ListaReservar } from "@/components/consulente/lista-reservar"
import { um } from "@/lib/supabase/normalizar"
import { buscarEnderecoTerreiro } from "@/lib/actions/configuracoes"

export default async function InicioConsulentePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, nome, terreiro_id, prioridade")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!consulente) redirect("/")

  // 🆕 Data de hoje (Brasil) para o filtro
  const tzoffset = (new Date()).getTimezoneOffset() * 60000
  const hoje = new Date(Date.now() - tzoffset).toISOString().split("T")[0]

  // Busca as giras abertas ou planejadas A PARTIR DE HOJE
  const { data: giras } = await supabase
    .from("giras")
    .select(`
      id, titulo, data, hora_inicio, hora_fim, local, tipo, status,
      imagem_divulgacao_url, capacidade_atendimentos, orixa_id,
      orixas:orixa_id (id, nome, imagem_url)
    `)
    .in("status", ["planejada", "aberta"])
    .gte("data", hoje) // 🆕 Filtra a partir de hoje
    .order("data", { ascending: true })

  // Reservas do consulente
  const { data: reservas } = await supabase
    .from("reservas")
    .select("id, numero, gira_id, status, horario")
    .eq("consulente_id", consulente.id)

  // Contagem de reservas ativas por gira
  const { data: todasReservas } = await supabase
    .from("reservas")
    .select("gira_id, status")
    .in("status", ["pendente", "confirmada"])

  // Busca o endereço do terreiro
  const enderecoTerreiro = await buscarEnderecoTerreiro()

  const girasNormalizadas = (giras ?? []).map((g) => ({
    ...g,
    orixas: um(g.orixas),
  }))

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Olá, {consulente.nome.split(" ")[0]}! 🌿</h1>
        <p className="text-muted-foreground">
          Confira as giras abertas e reserve sua vaga.
        </p>
      </div>

      <ListaReservar
        consulenteId={consulente.id}
        prioridade={consulente.prioridade}
        girasIniciais={girasNormalizadas}
        minhasReservasIniciais={reservas ?? []}
        todasReservas={todasReservas ?? []}
        enderecoTerreiro={enderecoTerreiro}
      />
    </div>
  )
}