import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { HomeCards, type CardHome } from "@/components/home-cards"
import {
  CalendarDays,
  HeartHandshake,
  Megaphone,
  Users,
  ScrollText,
  Music,
  Sparkles,
  Sun,
  Settings,
  HelpCircle,
} from "lucide-react"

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
    // 🥇 Destaques (topo - uso diário)
    {
      href: "/giras",
      label: "Giras",
      descricao: "Criar, ver e organizar",
      icon: CalendarDays,
      destaque: true,
    },
    {
      href: "/consulentes",
      label: "Consulentes",
      descricao: "Pessoas que consultam",
      icon: HeartHandshake,
      destaque: true,
    },
    {
      href: "/avisos",
      label: "Avisos",
      descricao: "Comunicar a comunidade",
      icon: Megaphone,
      destaque: true,
    },

    // 🥈 Normais (uso semanal)
    { href: "/membros", label: "Membros", icon: Users },
    { href: "/atendimentos", label: "Atendimentos", icon: ScrollText },
    { href: "/pontos-cantados", label: "Pontos Cantados", icon: Music },
    { href: "/entidades", label: "Entidades", icon: Sparkles },
    { href: "/orixas", label: "Orixás", icon: Sun },
    { href: "/configuracoes", label: "Configurações", icon: Settings },
    { href: "/ajuda/admin", label: "Ajuda", icon: HelpCircle },
  ]

  const cardsMembro: CardHome[] = [
    {
      href: "/giras",
      label: "Giras",
      descricao: "Ver escalas e giras",
      icon: CalendarDays,
      destaque: true,
    },
    {
      href: "/atendimentos",
      label: "Atendimentos",
      descricao: "Registrar e consultar",
      icon: ScrollText,
      destaque: true,
    },
    { href: "/consulentes", label: "Consulentes", icon: HeartHandshake },
    { href: "/pontos-cantados", label: "Pontos Cantados", icon: Music },
    { href: "/ajuda/cambone", label: "Ajuda", icon: HelpCircle },
  ]

  const cards = isAdmin ? cardsAdmin : cardsMembro

  return (
    <HomeCards
      titulo={`Olá, ${membro?.nome?.split(" ")[0] ?? "irmão"}! 🌿`}
      subtitulo={
        isAdmin
          ? "O que você quer fazer hoje?"
          : "Bem-vindo ao terreiro"
      }
      cards={cards}
    />
  )
}