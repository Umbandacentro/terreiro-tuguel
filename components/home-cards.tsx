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
  CalendarPlus,
  CalendarCheck,
  User,
  Home,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

export type IconeNome =
  | "CalendarDays"
  | "HeartHandshake"
  | "Megaphone"
  | "Users"
  | "ScrollText"
  | "Music"
  | "Sparkles"
  | "Sun"
  | "Settings"
  | "HelpCircle"
  | "CalendarPlus"
  | "CalendarCheck"
  | "User"
  | "Home"

const ICONES: Record<IconeNome, LucideIcon> = {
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
  CalendarPlus,
  CalendarCheck,
  User,
  Home,
}

export type CardHome = {
  href: string
  label: string
  descricao?: string
  icone: IconeNome
  destaque?: boolean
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
  const destaques = cards.filter((c) => c.destaque)
  const normais = cards.filter((c) => !c.destaque)

  return (
    <div className="space-y-6">
      <div className="text-center space-y-1 pt-2">
        <h1 className="text-2xl font-bold text-amber-800">{titulo}</h1>
        <p className="text-sm text-muted-foreground">{subtitulo}</p>
      </div>

      {destaques.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {destaques.map((card) => (
            <CardGrande key={card.href} card={card} />
          ))}
        </div>
      )}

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
  const Icon = ICONES[card.icone]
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
      <svg
        className="h-5 w-5 text-amber-600 shrink-0 group-hover:translate-x-1 transition-transform"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5l7 7-7 7"
        />
      </svg>
    </Link>
  )
}

function CardPequeno({ card }: { card: CardHome }) {
  const Icon = ICONES[card.icone]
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