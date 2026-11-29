import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AgendarConsultas } from "@/components/consulente/agendar-consultas"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default async function AgendarPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // Pega os dados do consulente logado
  const { data: consulente } = await supabase
    .from("consulentes")
    .select("id, terreiro_id, nome")
    .eq("user_id", user.id)
    .single()

  if (!consulente) {
    return (
      <div className="p-8 text-center">
        <p>Você precisa ser um consulente cadastrado para agendar.</p>
        <Button asChild className="mt-4"><Link href="/inicio">Voltar</Link></Button>
      </div>
    )
  }

  // Busca o nome do terreiro
  const { data: terreiro } = await supabase
    .from("terreiros")
    .select("nome")
    .eq("id", consulente.terreiro_id)
    .single()

  // Busca todos os agendamentos futuros deste terreiro, trazendo o nome do tipo de atendimento
  const hoje = new Date().toISOString()
  const { data: agendamentos } = await supabase
    .from("agendamentos")
    .select(`
      *,
      tipos_atendimento ( nome )
    `)
    .eq("terreiro_id", consulente.terreiro_id)
    .gte("data_hora_inicio", hoje)
    .order("data_hora_inicio", { ascending: true })

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/inicio">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Agendar Atendimento</h1>
          <p className="text-sm text-muted-foreground">Escolha o melhor dia e horário para sua consulta no {terreiro?.nome || 'Terreiro'}.</p>
        </div>
      </div>

      <AgendarConsultas 
        agendamentosIniciais={agendamentos || []} 
        consulenteId={consulente.id}
        terreiroNome={terreiro?.nome || 'Terreiro'}
      />
    </div>
  )
}