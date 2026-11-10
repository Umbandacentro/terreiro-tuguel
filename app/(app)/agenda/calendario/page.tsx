import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AgendaCalendario } from "@/components/agenda/agenda-calendario"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default async function CalendarioPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // 1. Verifica se é admin e pega o terreiro
  const { data: membro } = await supabase
    .from("membros")
    .select("terreiro_id, is_admin")
    .eq("user_id", user.id)
    .single()

  if (!membro?.is_admin) redirect("/inicio")

  // 2. Busca o nome do terreiro (para a mensagem do WhatsApp)
  const { data: terreiro } = await supabase
    .from("terreiros")
    .select("nome")
    .eq("id", membro.terreiro_id)
    .single()

  // 3. Busca todos os agendamentos do início do dia de hoje em diante
  const inicioDoDia = new Date()
  inicioDoDia.setHours(0, 0, 0, 0)

  const { data: agendamentos } = await supabase
    .from("agendamentos")
    .select(`
      *,
      consulentes (nome, telefone),
      tipos_atendimento (nome)
    `)
    .eq("terreiro_id", membro.terreiro_id)
    .gte("data_hora_inicio", inicioDoDia.toISOString())
    .order("data_hora_inicio", { ascending: true })

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-amber-800">Calendário de Atendimentos</h1>
          <p className="text-muted-foreground">Clique em um dia para ver e gerenciar os horários.</p>
        </div>
        <Link href="/agenda">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar para Agenda
          </Button>
        </Link>
      </div>

      <AgendaCalendario 
        agendamentosIniciais={agendamentos || []} 
        terreiroNome={terreiro?.nome || "Terreiro"} 
      />
    </div>
  )
}