import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { HomeCards, type CardHome } from "@/components/home-cards"
import {
  CalendarPlus,
  CalendarCheck,
  ScrollText,
  Music,
  Sun,
  User,
  HelpCircle,
} from "lucide-react"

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

  // Verifica se a flag de orixás está ligada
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
      icon: CalendarPlus,
      destaque: true,
    },
    {
      href: "/minhas-reservas",
      label: "Minhas Reservas",
      descricao: "Suas senhas de atendimento",
      icon: CalendarCheck,
      destaque: true,
    },
    {
      href: "/meus-atendimentos",
      label: "Meus Atendimentos",
      icon: ScrollText,
    },
    { href: "/pontos", label: "Pontos Cantados", icon: Music },
    // Orixás só aparece se a flag estiver ligada
    ...(orixasVisiveis
      ? [{ href: "/meus-orixas", label: "Orixás", icon: Sun } as CardHome]
      : []),
    { href: "/meu-perfil", label: "Meu Perfil", icon: User },
    { href: "/ajuda/consulente", label: "Ajuda", icon: HelpCircle },
  ]

  return (
    <HomeCards
      titulo={`Olá, ${consulente.nome.split(" ")[0]}! 🌿`}
      subtitulo="O que você quer fazer hoje?"
      cards={cards}
    />
  )
}