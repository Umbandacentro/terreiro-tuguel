"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  ScrollText,
  CalendarPlus,
  CalendarCheck,
  User,
} from "lucide-react"

const menus = [
  {
    href: "/meus-atendimentos",
    label: "Meus Atendimentos",
    icon: ScrollText,
  },
  { href: "/reservar", label: "Reservar", icon: CalendarPlus },
  { href: "/minhas-reservas", label: "Minhas Reservas", icon: CalendarCheck },
  { href: "/meu-perfil", label: "Meu Perfil", icon: User },
]

export function SidebarConsulente() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-card">
      <div className="h-16 flex items-center px-6 border-b">
        <span className="font-bold text-lg">Terreiro</span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {menus.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}