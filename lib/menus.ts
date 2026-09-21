import {
  LayoutDashboard,
  Users,
  Sparkles,
  Sun,
  HeartHandshake,
  CalendarDays,
  Music,
  ScrollText,
  CalendarPlus,
  CalendarCheck,
  User,
  HelpCircle,
  Settings,
  Megaphone,
  type LucideIcon,
} from "lucide-react"

export type Perfil = "admin" | "membro" | "consulente"

export type MenuItem = {
  href: string
  label: string
  icon: LucideIcon
  /** Se preenchido, o item só aparece quando essa flag está ligada */
  requerFlag?: "orixas_visiveis_logados"
}

export const MENUS_POR_PERFIL: Record<Perfil, MenuItem[]> = {
  admin: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/membros", label: "Membros", icon: Users },
    { href: "/entidades", label: "Entidades", icon: Sparkles },
    { href: "/orixas", label: "Orixás", icon: Sun },
    { href: "/consulentes", label: "Consulentes", icon: HeartHandshake },
    { href: "/giras", label: "Giras", icon: CalendarDays },
    { href: "/pontos-cantados", label: "Pontos Cantados", icon: Music },
    { href: "/atendimentos", label: "Atendimentos", icon: ScrollText },
    { href: "/avisos", label: "Avisos", icon: Megaphone },
    { href: "/configuracoes", label: "Configurações", icon: Settings },
    { href: "/ajuda/admin", label: "Ajuda", icon: HelpCircle },
  ],
  membro: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/ajuda/cambone", label: "Ajuda", icon: HelpCircle },
  ],
  consulente: [
    {
      href: "/meus-atendimentos",
      label: "Meus Atendimentos",
      icon: ScrollText,
    },
    { href: "/reservar", label: "Reservar", icon: CalendarPlus },
    {
      href: "/minhas-reservas",
      label: "Minhas Reservas",
      icon: CalendarCheck,
    },
    {
      href: "/meus-orixas",
      label: "Orixás",
      icon: Sun,
      requerFlag: "orixas_visiveis_logados",
    },
    { href: "/pontos", label: "Pontos Cantados", icon: Music },
    { href: "/meu-perfil", label: "Meu Perfil", icon: User },
    { href: "/ajuda/consulente", label: "Ajuda", icon: HelpCircle },
  ],
}