import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export default function AjudaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-amber-50">
      <header className="border-b bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/ajuda" className="font-semibold text-amber-700">
            Central de Ajuda
          </Link>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8">{children}</main>
      <footer className="max-w-3xl mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
        Terreiro de Umbanda Só Toyota · <Link href="/ajuda" className="underline">Central de Ajuda</Link>
      </footer>
    </div>
  )
}