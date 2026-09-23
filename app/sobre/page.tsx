import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Sobre o Terreiro",
}

export default async function SobrePage() {
  const supabase = await createClient()

  const { data: sobre } = await supabase
    .from("sobre_terreiro")
    .select("titulo, historia, imagem_url, atualizado_em")
    .maybeSingle()

  const temConteudo = !!(sobre?.historia || sobre?.titulo || sobre?.imagem_url)

  return (
    <div className="min-h-screen bg-amber-50">
      <header className="border-b bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
          <span className="text-muted-foreground">·</span>
          <span className="font-semibold text-amber-700">Sobre o Terreiro</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {!temConteudo ? (
          <div className="rounded-lg border bg-card p-12 text-center space-y-3">
            <p className="text-4xl">🌿</p>
            <h1 className="text-xl font-semibold text-amber-800">
              Em breve
            </h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              A história do Terreiro Só Toyota está sendo preparada com carinho.
              Volte em breve para conhecer nossa caminhada.
            </p>
          </div>
        ) : (
          <article className="space-y-6">
            {sobre?.imagem_url && (
              <div className="w-full rounded-lg overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sobre.imagem_url}
                  alt={sobre.titulo ?? "Terreiro Só Toyota"}
                  className="w-full h-auto block"
                />
              </div>
            )}

            <div className="space-y-2 text-center">
              <div className="inline-block text-xs font-medium text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
                🕯️ Nossa História
              </div>
              {sobre?.titulo && (
                <h1 className="text-3xl font-bold text-amber-800">
                  {sobre.titulo}
                </h1>
              )}
            </div>

            {sobre?.historia && (
              <div className="rounded-lg border bg-card p-6 sm:p-8">
                <div className="text-[15px] leading-relaxed text-foreground whitespace-pre-wrap">
                  {sobre.historia}
                </div>
              </div>
            )}

            <div className="text-center text-xs text-muted-foreground pt-4">
              Terreiro de Umbanda Só Toyota · app.sostoyota.com.br
            </div>
          </article>
        )}
      </main>
    </div>
  )
}