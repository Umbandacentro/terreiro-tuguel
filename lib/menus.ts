import {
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
  Home,
  Flame,
  Tag,
  Leaf,
  Clock,
  ShoppingBag,
  ShoppingCart,
  Package,
  ReceiptText,
  Store,
  Tags,
  Droplets, // 🆕 Ícone para Banhos
  type LucideIcon,
} from "lucide-react"

export type Perfil = "admin" | "membro" | "consulente"

export type MenuItem = {
  href: string
  label: string
  icon: LucideIcon
  requerFlag?: "orixas_visiveis_logados"
}

export const MENUS_POR_PERFIL: Record<Perfil, MenuItem[]> = {
  admin: [
    { href: "/dashboard", label: "Menu", icon: Home },
    { href: "/membros", label: "Membros", icon: Users },
    { href: "/entidades", label: "Entidades", icon: Sparkles },
    { href: "/orixas", label: "Orixás", icon: Sun },
    { href: "/consulentes", label: "Consulentes", icon: HeartHandshake },
    { href: "/giras", label: "Giras", icon: CalendarDays },
    { href: "/agenda", label: "Agenda", icon: Clock },
    { href: "/tipos-gira", label: "Tipos de Gira", icon: Tag },
    { href: "/pontos-cantados", label: "Pontos Cantados", icon: Music },
    { href: "/ervas", label: "Ervas e suas Funções", icon: Leaf },
    { href: "/banhos", label: "Banhos", icon: Droplets }, // 🆕 Adicionado aqui
    { href: "/atendimentos", label: "Atendimentos", icon: ScrollText },
    { href: "/avisos", label: "Avisos", icon: Megaphone },

    // ---- LOJA ----
    { href: "/loja/admin", label: "Painel da Loja", icon: ShoppingBag },
    { href: "/loja/admin/pedidos", label: "Pedidos Recebidos", icon: ReceiptText },
    { href: "/loja/admin/produtos", label: "Produtos", icon: Package },
    { href: "/loja/admin/categorias", label: "Categorias", icon: Tags },
    { href: "/loja/admin/configuracoes", label: "Config. da Loja", icon: Store },

    { href: "/configuracoes", label: "Configurações", icon: Settings },
    { href: "/ajuda/admin", label: "Ajuda", icon: HelpCircle },
    { href: "/sobre", label: "Sobre a Casa", icon: Flame },
  ],
  membro: [
    { href: "/dashboard", label: "Menu", icon: Home },
    { href: "/atendimentos", label: "Atendimentos", icon: ScrollText },
    { href: "/ervas", label: "Ervas e suas Funções", icon: Leaf },
    { href: "/banhos", label: "Banhos", icon: Droplets }, // 🆕 Adicionado aqui
    { href: "/ajuda/cambone", label: "Ajuda", icon: HelpCircle },
    { href: "/sobre", label: "Sobre a Casa", icon: Flame },
  ],
  consulente: [
    { href: "/inicio", label: "Giras", icon: CalendarDays },
    { href: "/agendar", label: "Agendar Consulta", icon: Clock },
    
    // ---- LOJA DO CONSULENTE ----
    { href: "/loja", label: "Loja de Artigos", icon: ShoppingBag },
    { href: "/loja/carrinho", label: "Meu Carrinho", icon: ShoppingCart },
    { href: "/minhas-compras", label: "Minhas Compras", icon: Package }, 
    
    { href: "/menu", label: "Menu", icon: Home },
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
    { href: "/ervas", label: "Ervas e suas Funções", icon: Leaf },
    { href: "/banhos", label: "Banhos", icon: Droplets }, // 🆕 Adicionado aqui
    { href: "/meu-perfil", label: "Meu Perfil", icon: User },
    { href: "/ajuda/consulente", label: "Ajuda", icon: HelpCircle },
    { href: "/sobre", label: "Sobre a Casa", icon: Flame },
  ],
}