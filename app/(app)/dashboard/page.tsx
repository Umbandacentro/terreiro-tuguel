import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { HomeCards, type CardHome } from "@/components/home-cards"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: membro } = await supabase
    .from("membros")
    .select("id, nome, is_admin, terreiro_id")
    .eq("user_id", user.id)
    .single()

  const isAdmin = membro?.is_admin ?? false

  const cardsAdmin: CardHome[] = [
    {
      href: "/giras",
      label: "Giras",
      descricao: "Criar, ver e organizar",
      icone: "CalendarDays",
      destaque: true,
    },
    {
      href: "/consulentes",
      label: "Consulentes",
      descricao: "Pessoas que consultam",
      icone: "HeartHandshake",
      destaque: true,
    },
    {
      href: "/avisos",
      label: "Avisos",
      descricao: "Comunicar a comunidade",
      icone: "Megaphone",
      destaque: true,
    },
    { href: "/membros", label: "Membros", icone: "Users" },
    { href: "/atendimentos", label: "Atendimentos", icone: "ScrollText" },
    { href: "/pontos-cantados", label: "Pontos Cantados", icone: "Music" },
    { href: "/entidades", label: "Entidades", icone: "Sparkles" },
    { href: "/orixas", label: "Orixás", icone: "Sun" },
    { href: "/configuracoes", label: "Configurações", icone: "Settings" },
    { href: "/ajuda/admin", label: "Ajuda", icone: "HelpCircle" },
  ]

  const cardsMembro: CardHome[] = [
    {
      href: "/giras",
      label: "Giras",
      descricao: "Ver escalas e giras",
      icone: "CalendarDays",
      destaque: true,
    },
    {
      href: "/atendimentos",
      label: "Atendimentos",
      descricao: "Registrar e consultar",
      icone: "ScrollText",
      destaque: true,
    },
    { href: "/consulentes", label: "Consulentes", icone: "HeartHandshake" },
    { href: "/pontos-cantados", label: "Pontos Cantados", icone: "Music" },
    { href: "/ajuda/cambone", label: "Ajuda", icone: "HelpCircle" },
  ]

  const cards = isAdmin ? cardsAdmin : cardsMembro

  return (
    <HomeCards
      titulo={`Olá, ${membro?.nome?.split(" ")[0] ?? "irmão"}! 🌿`}
      subtitulo={
        isAdmin ? "O que você quer fazer hoje?" : "Bem-vindo ao terreiro"
      }
      cards={cards}
    />
  )
}