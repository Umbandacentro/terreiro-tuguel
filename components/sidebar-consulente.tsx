"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { MENUS_POR_PERFIL } from "@/lib/menus"
import { createClient } from "@/lib/supabase/client"
import { useState } from "react"

export function SidebarConsulente({
  flags = {},
  logoUrl,
  nomeTerreiro,
}: {
  flags?: Record<string, boolean>
  logoUrl?: string | null
  nomeTerreiro?: string | null
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [saindo, setSaindo] = useState(false)

  const items = MENUS_POR_PERFIL.consulente.filter((item) => {
    if (!item.requerFlag) return true
    return flags[item.requerFlag] === true
  })

  async function handleSair() {
    setSaindo(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/?saiu=1")
    router.refresh()
  }

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-card sticky top-0 h-screen">
      <div className="min-h-[4rem] flex items-center px-6 py-2 border-b gap-3 shrink-0">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt="Logo do terreiro"
            className="h-9 w-9 object-contain shrink-0"
          />
        ) : null}
        {/* 🆕 Nome do terreiro quebrando em 2 linhas se precisar */}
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
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="border-t p-4 shrink-0">
        <button
          type="button"
          onClick={handleSair}
          disabled={saindo}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          {saindo ? "Saindo..." : "Sair"}
        </button>
      </div>
    </aside>
  )
}