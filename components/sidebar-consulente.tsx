"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { MENUS_POR_PERFIL } from "@/lib/menus"
import { sairAction } from "@/lib/actions/auth"

export function SidebarConsulente({
  flags = {},
}: {
  flags?: Record<string, boolean>
}) {
  const pathname = usePathname()
  const items = MENUS_POR_PERFIL.consulente.filter((item) => {
    if (!item.requerFlag) return true
    return flags[item.requerFlag] === true
  })

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-card sticky top-0 h-screen">
      <div className="h-16 flex items-center px-6 border-b shrink-0">
        <span className="font-bold text-lg">Terreiro</span>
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
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="border-t p-4 shrink-0">
        <form action={sairAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </form>
      </div>
    </aside>
  )
}