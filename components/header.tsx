"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { LogOut, User, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { MENUS_POR_PERFIL, type Perfil } from "@/lib/menus"

export function Header({ nome, perfil }: { nome: string; perfil: Perfil }) {
  const router = useRouter()
  const pathname = usePathname()
  const [menuAberto, setMenuAberto] = useState(false)
  const [saindo, setSaindo] = useState(false)

  const items = MENUS_POR_PERFIL[perfil] ?? []

  async function handleLogout() {
    if (saindo) return
    setSaindo(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/?saiu=1")
    router.refresh()
  }

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-3 sm:px-6">
      <div className="flex items-center gap-2 min-w-0">
        {/* Botão menu mobile */}
        <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden shrink-0"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 flex flex-col">
            <SheetHeader className="h-16 px-6 border-b flex flex-row items-center justify-start space-y-0 shrink-0">
              <SheetTitle className="font-bold text-lg">Terreiro</SheetTitle>
            </SheetHeader>
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {items.map((item) => {
                const Icon = item.icon
                const active = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuAberto(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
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
            {/* 🆕 Sair dentro do menu mobile */}
            <div className="border-t p-4 shrink-0">
              <button
                type="button"
                onClick={handleLogout}
                disabled={saindo}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                {saindo ? "Saindo..." : "Sair"}
              </button>
            </div>
          </SheetContent>
        </Sheet>

        {/* Nome do usuário */}
        <div className="flex items-center gap-2 text-sm min-w-0">
          <User className="h-4 w-4 text-muted-foreground hidden sm:inline shrink-0" />
          <span className="font-medium truncate">
            {nome}
          </span>
          <span className="text-muted-foreground text-xs capitalize hidden sm:inline shrink-0">
            ({perfil})
          </span>
        </div>
      </div>

      {/* 🆕 Botão Sair com texto visível em TODOS os tamanhos */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleLogout}
        disabled={saindo}
        className="shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
      >
        <LogOut className="h-4 w-4 sm:mr-2" />
        <span className="hidden sm:inline">
          {saindo ? "Saindo..." : "Sair"}
        </span>
      </Button>
    </header>
  )
}