"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { MENUS_POR_PERFIL, type Perfil } from "@/lib/menus"

export function Sidebar({
  perfil,
  logoUrl,
  nomeTerreiro,
}: {
  perfil: Perfil
  logoUrl?: string | null
  nomeTerreiro?: string | null
}) {
  const pathname = usePathname()
  const items = MENUS_POR_PERFIL[perfil] ?? []

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-card">
      <div className="min-h-[4rem] flex items-center px-6 py-2 border-b gap-3">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt="Logo do terreiro"
            className="h-9 w-9 object-contain shrink-0"
          />
        ) : null}
        <span className="font-bold text-sm leading-tight line-clamp-2">
          {nomeTerreiro || "Terreiro"}
        </span>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {items.map((item) => {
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
              {/* Evita erro de hidratação se a label mudar no client */}
              <span suppressHydrationWarning>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
