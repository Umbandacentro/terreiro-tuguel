"use client"

import Link from "next/link"
import {
  CalendarDays,
  HeartHandshake,
  Megaphone,
  Users,
  ScrollText,
  Music,
  Sparkles,
  Sun,
  Settings,
  HelpCircle,
  BookOpen,
  CalendarPlus,
  CalendarCheck,
  User,
  ArrowRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

export type CardHome = {
  href: string
  label: string
  descricao?: string
  icon: LucideIcon
  destaque?: boolean
}

const ICONES_POR_LABEL: Record<string, LucideIcon> = {
  Dashboard: CalendarDays,
  Giras: CalendarDays,
  Consulentes: HeartHandshake,
  Avisos: Megaphone,
  Membros: Users,
  Atendimentos: ScrollText,
  "Pontos Cantados": Music,
  Entidades: Sparkles,
  Orixás: Sun,
  Configurações: Settings,
  Ajuda: HelpCircle,
  Reservar: CalendarPlus,
  "Minhas Reservas": CalendarCheck,
  "Meus Atendimentos": ScrollText,
  "Meu Perfil": User,
}

export function HomeCards({
  titulo,
  subtitulo,
  cards,
}: {
  titulo: string
  subtitulo: string
  cards: CardHome[]
}) {
  // Separa em destaque (topo) e normais (resto)
  const destaques = cards.filter((c) => c.destaque)
  const normais = cards.filter((c) => !c.destaque)

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="text-center space-y-1 pt-2">
        <h1 className="text-2xl font-bold text-amber-800">{titulo}</h1>
        <p className="text-sm text-muted-foreground">{subtitulo}</p>
      </div>

      {/* Cards em destaque (grandes) */}
      {destaques.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {destaques.map((card) => (
            <CardGrande key={card.href} card={card} />
          ))}
        </div>
      )}

      {/* Cards normais (menores) */}
      {normais.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {normais.map((card) => (
            <CardPequeno key={card.href} card={card} />
          ))}
        </div>
      )}
    </div>
  )
}

function CardGrande({ card }: { card: CardHome }) {
  const Icon = card.icon
  return (
    <Link
      href={card.href}
      className="group flex items-center gap-4 rounded-xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100/50 p-5 transition-all hover:border-amber-400 hover:shadow-lg hover:scale-[1.02]"
    >
      <div className="rounded-full bg-amber-500 p-3.5 shrink-0 shadow-md">
        <Icon className="h-7 w-7 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-lg text-amber-900">{card.label}</p>
        {card.descricao && (
          <p className="text-sm text-amber-800/70 mt-0.5">{card.descricao}</p>
        )}
      </div>
      <ArrowRight className="h-5 w-5 text-amber-600 shrink-0 group-hover:translate-x-1 transition-transform" />
    </Link>
  )
}

function CardPequeno({ card }: { card: CardHome }) {
  const Icon = card.icon
  return (
    <Link
      href={card.href}
      className="group flex flex-col items-center justify-center gap-2 rounded-xl border bg-card p-4 text-center transition-all hover:bg-amber-50 hover:border-amber-300 hover:shadow-md hover:scale-[1.03] min-h-[100px]"
    >
      <div className="rounded-full bg-amber-100 p-2.5 group-hover:bg-amber-200 transition-colors">
        <Icon className="h-5 w-5 text-amber-700" />
      </div>
      <span className="text-xs sm:text-sm font-medium leading-tight">
        {card.label}
      </span>
    </Link>
  )
}