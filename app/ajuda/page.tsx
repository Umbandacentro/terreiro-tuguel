import Link from "next/link"
import {
  BookOpen,
  ShieldCheck,
  Users,
  HeartHandshake,
  ChevronRight,
} from "lucide-react"

const artigos = [
  {
    href: "/ajuda/consulente",
    titulo: "Manual do Consulente",
    descricao: "Como se cadastrar, reservar uma gira, ver seus atendimentos e mais.",
    icon: HeartHandshake,
  },
  {
    href: "/ajuda/lgpd",
    titulo: "Por que pedimos seus dados? (LGPD)",
    descricao:
      "Entenda como o terreiro protege suas informações e por que o consentimento é importante.",
    icon: ShieldCheck,
  },
  {
    href: "/ajuda/cambone",
    titulo: "Manual do Cambone",
    descricao: "Como registrar atendimentos no dia da gira.",
    icon: Users,
  },
  {
    href: "/ajuda/admin",
    titulo: "Manual do Administrador",
    descricao: "Como gerenciar giras, membros, consulentes e atendimentos.",
    icon: BookOpen,
  },
]

export const metadata = {
  title: "Central de Ajuda · Terreiro",
}

export default function AjudaPage() {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-amber-800">
          🌿 Central de Ajuda
        </h1>
        <p className="text-muted-foreground">
          Encontre respostas para suas dúvidas sobre o app do terreiro
        </p>
      </div>

      <div className="grid gap-3">
        {artigos.map((a) => {
          const Icon = a.icon
          return (
            <Link
              key={a.href}
              href={a.href}
              className="group flex items-start gap-4 rounded-lg border bg-card p-5 transition-colors hover:bg-amber-50 hover:border-amber-300"
            >
              <div className="shrink-0 rounded-full bg-amber-100 p-2.5">
                <Icon className="h-5 w-5 text-amber-700" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-base group-hover:text-amber-800">
                  {a.titulo}
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {a.descricao}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
            </Link>
          )
        })}
      </div>

      <div className="rounded-lg bg-amber-100/60 border border-amber-200 p-5 text-sm">
        <p className="font-medium text-amber-900 mb-1">
          Não encontrou o que procurava?
        </p>
        <p className="text-amber-800">
          Fale diretamente com a administração do terreiro pelo telefone ou
          WhatsApp.
        </p>
      </div>
    </div>
  )
}