"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet"
import { LogOut, User, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { MENUS_POR_PERFIL, type Perfil } from "@/lib/menus"

export function Header({ 
  nome, perfil, corMenu, menuTextClass 
}: { 
  nome?: string
  perfil?: Perfil 
  corMenu?: string
  menuTextClass?: string 
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [menuAberto, setMenuAberto] = useState(false)
  const [saindo, setSaindo] = useState(false)

  const items = perfil ? MENUS_POR_PERFIL[perfil] ?? [] : []

  const todosOsItens = Object.values(MENUS_POR_PERFIL).flat()
  const currentItem = todosOsItens.find(
    (item) => pathname === item.href || pathname.startsWith(item.href + "/")
  )

  let tituloPagina = currentItem?.label
  if (!tituloPagina && pathname !== "/") {
    const segment = pathname.split("/")[1]
    tituloPagina = segment ? segment.charAt(0).toUpperCase() + segment.slice(1).replace("-", " ") : "Painel"
  }
  if (pathname === "/") tituloPagina = "Painel"

  async function handleLogout() {
    if (saindo) return
    setSaindo(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/?saiu=1")
    router.refresh()
  }

  // Menu mobile: fundo sólido. Se o terreiro escolheu cor de menu, usa ela; senão, bg-background.
  const isDarkMenu = menuTextClass === "text-white"

  return (
    <header 
      className={cn(
        "h-16 border-b flex items-center justify-between gap-4 px-3 sm:px-6 shrink-0 transition-colors duration-300",
        corMenu ? (isDarkMenu ? "border-white/10" : "border-black/10") : "border-primary/20 bg-primary/5"
      )}
      style={corMenu ? { backgroundColor: corMenu } : {}}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className={cn("md:hidden shrink-0 h-10 w-10", menuTextClass)}>
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>

          {/* 🆕 MENU MOBILE SÓLIDO */}
          <SheetContent
            side="left"
            className={cn(
              "p-0 w-[280px] flex flex-col border-r",
              corMenu
                ? (isDarkMenu ? "border-white/10 text-white" : "border-black/10 text-black")
                : "border-primary/20 bg-background text-foreground"
            )}
            style={corMenu ? { backgroundColor: corMenu } : undefined}
          >
            <SheetHeader className={cn(
              "h-16 px-6 border-b flex flex-row items-center justify-start space-y-0 shrink-0",
              corMenu
                ? (isDarkMenu ? "border-white/10" : "border-black/10")
                : "border-primary/20 bg-primary/10"
            )}>
              <SheetTitle className={cn(
                "font-bold text-lg",
                corMenu ? (isDarkMenu ? "text-white" : "text-black") : "text-primary"
              )}>
                Terreiro
              </SheetTitle>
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
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-all duration-200",
                      active
                        ? "bg-primary text-primary-foreground font-medium shadow-sm"
                        : corMenu
                          ? (isDarkMenu
                              ? "hover:bg-white/10 text-white"
                              : "hover:bg-black/10 text-black")
                          : "hover:bg-primary/10 hover:text-primary text-foreground"
                    )}
                  >
                    <Icon className={cn(
                      "h-4 w-4",
                      active
                        ? "text-primary-foreground"
                        : corMenu
                          ? (isDarkMenu ? "text-white/80" : "text-black/80")
                          : "text-primary/70"
                    )} />
                    {item.label}
                  </Link>
                )
              })}
            </nav>

            <div className={cn(
              "border-t p-4 shrink-0",
              corMenu
                ? (isDarkMenu ? "border-white/10" : "border-black/10")
                : "border-primary/20"
            )}>
              <button
                onClick={handleLogout}
                disabled={saindo}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors disabled:opacity-50",
                  corMenu
                    ? (isDarkMenu ? "text-white hover:bg-destructive/20 hover:text-red-300" : "text-black hover:bg-destructive/10 hover:text-destructive")
                    : "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                )}
              >
                <LogOut className="h-4 w-4" /> {saindo ? "Saindo..." : "Sair"}
              </button>
            </div>
          </SheetContent>
        </Sheet>

        <h1 className={cn("text-xl font-bold truncate", menuTextClass || "text-primary")}>
          {tituloPagina}
        </h1>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className={cn("font-semibold text-sm leading-tight", menuTextClass || "text-primary")}>{nome || "Usuário"}</span>
            <span className={cn("text-[10px] uppercase tracking-wider", menuTextClass ? (isDarkMenu ? "text-white/70" : "text-black/70") : "text-muted-foreground")}>{perfil || "Membro"}</span>
          </div>
          <div className={cn("flex items-center justify-center h-9 w-9 rounded-full border", 
            isDarkMenu ? "bg-white/20 text-white border-white/30" : (menuTextClass === "text-black" ? "bg-black/10 text-black border-black/20" : "bg-primary/10 text-primary border-primary/20")
          )}>
            <User className="h-4 w-4" />
          </div>
        </div>
        <div className={cn("h-6 w-px mx-1 hidden sm:block", isDarkMenu ? "bg-white/20" : (menuTextClass === "text-black" ? "bg-black/20" : "bg-primary/20"))}></div>
        <Button variant="ghost" size="icon" onClick={handleLogout} disabled={saindo} className={cn("shrink-0 h-9 w-9 hover:bg-destructive/10 hover:text-destructive", menuTextClass || "text-muted-foreground")} title="Sair">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  )
}