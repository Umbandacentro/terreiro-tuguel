import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { HomeCards, type CardHome } from "@/components/home-cards"

export default async function InicioConsulentePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, nome, terreiro_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!consulente) redirect("/")

  const { data: config } = await supabase
    .from("configuracoes_terreiro")
    .select("orixas_visiveis_logados")
    .eq("terreiro_id", consulente.terreiro_id)
    .maybeSingle()

  const orixasVisiveis = config?.orixas_visiveis_logados ?? false

  const cards: CardHome[] = [
    {
      href: "/reservar",
      label: "Reservar",
      descricao: "Agendar vaga em uma gira",
      icone: "CalendarPlus",
      destaque: true,
    },
    {
      href: "/minhas-reservas",
      label: "Minhas Reservas",
      descricao: "Suas senhas de atendimento",
      icone: "CalendarCheck",
      destaque: true,
    },
    {
      href: "/meus-atendimentos",
      label: "Meus Atendimentos",
      icone: "ScrollText",
    },
    { href: "/pontos", label: "Pontos Cantados", icone: "Music" },
    ...(orixasVisiveis
      ? [
          {
            href: "/meus-orixas",
            label: "Orixás",
            icone: "Sun" as const,
          },
        ]
      : []),
    { href: "/meu-perfil", label: "Meu Perfil", icone: "User" },
    { href: "/ajuda/consulente", label: "Ajuda", icone: "HelpCircle" },
  ]

  return (
    <HomeCards
      titulo={`Olá, ${consulente.nome.split(" ")[0]}! 🌿`}
      subtitulo="O que você quer fazer hoje?"
      cards={cards}
    />
  )
}