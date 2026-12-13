"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { MENUS_POR_PERFIL, type Perfil } from "@/lib/menus"

export function Sidebar({
  perfil,
  logoUrl,
  nomeTerreiro,
  corMenu,
  menuTextClass,
  menuHoverClass
}: {
  perfil: Perfil
  logoUrl?: string | null
  nomeTerreiro?: string | null
  corMenu?: string
  menuTextClass?: string
  menuHoverClass?: string
}) {
  const pathname = usePathname()
  const items = MENUS_POR_PERFIL[perfil] ?? []

  return (
    <aside 
      className={cn(
        "hidden md:flex w-56 flex-col border-r transition-colors duration-300",
        corMenu ? "border-transparent" : "border-primary/20 bg-primary/5"
      )}
      style={corMenu ? { backgroundColor: corMenu } : {}}
    >
      <div className={cn(
        "min-h-[4rem] flex items-center px-6 py-2 border-b gap-3",
        corMenu ? (menuTextClass === "text-white" ? "border-white/10" : "border-black/10") : "border-primary/20"
      )}>
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="Logo do terreiro" className="h-9 w-9 object-contain shrink-0" />
        )}
        <span className={cn("font-bold text-sm leading-tight line-clamp-2", menuTextClass)}>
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
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all duration-200",
                active 
                  ? "bg-primary text-primary-foreground font-medium shadow-sm" 
                  : cn(menuHoverClass, menuTextClass, "opacity-80 hover:opacity-100")
              )}
            >
              <Icon className="h-4 w-4" />
              <span suppressHydrationWarning>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}