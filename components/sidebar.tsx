'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Sparkles,
  Sun,
  HeartHandshake,
  CalendarDays,
  Music,
  ScrollText,
} from "lucide-react"
import { cn } from '@/lib/utils'

type Perfil = 'admin' | 'membro' | 'consulente'

const menusPorPerfil: Record<
  Perfil,
  { href: string; label: string; icon: React.ElementType }[]
> = {
  admin: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/membros", label: "Membros", icon: Users },
    { href: "/entidades", label: "Entidades", icon: Sparkles },
    { href: "/orixas", label: "Orixás", icon: Sun },
    { href: "/consulentes", label: "Consulentes", icon: HeartHandshake },
    { href: "/giras", label: "Giras", icon: CalendarDays },
    { href: "/pontos-cantados", label: "Pontos Cantados", icon: Music },
    { href: "/atendimentos", label: "Atendimentos", icon: ScrollText },
  ],
  membro: [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ],
  consulente: [
    { href: '/dashboard', label: 'Meus Atendimentos', icon: LayoutDashboard },
  ],
}

export function Sidebar({ perfil }: { perfil: Perfil }) {
  const pathname = usePathname()
  const items = menusPorPerfil[perfil] ?? []

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-card">
      <div className="h-16 flex items-center px-6 border-b">
        <span className="font-bold text-lg">Terreiro</span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {items.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent hover:text-accent-foreground'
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