import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Flame } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function TVAutoPage() {
  const supabase = await createClient()
  const hoje = new Date().toISOString().split("T")[0]

  // Busca a gira que está rolando hoje e está aberta
  const { data: giraHoje } = await supabase
    .from("giras")
    .select("id")
    .eq("data", hoje)
    .eq("status", "aberta")
    .limit(1)
    .maybeSingle()

  // Se achou a gira de hoje, manda direto pra tela do painel dela
  if (giraHoje) {
    redirect(`/painel/${giraHoje.id}`)
  }

  // Se não tem gira hoje, mostra tela de espera
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-8">
      <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 text-center space-y-6 max-w-md w-full">
        <div className="bg-amber-500/10 p-4 rounded-full inline-block">
          <Flame className="h-16 w-16 text-amber-500" />
        </div>
        <h1 className="text-3xl font-bold text-zinc-100">Terreiro Só Toyota</h1>
        <p className="text-zinc-400 text-lg">
          Nenhuma gira aberta para hoje.
        </p>
        <p className="text-sm text-zinc-600">
          O painel vai atualizar automaticamente quando uma gira for criada para o dia de hoje.
        </p>
      </div>
    </div>
  )
}