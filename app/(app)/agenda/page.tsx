import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AgendaAdmin } from "@/components/agenda/agenda-admin"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CalendarDays } from "lucide-react"

export default async function AgendaPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // 1. Busca o terreiro e verifica se é admin
  const { data: membro } = await supabase
    .from("membros")
    .select("terreiro_id, is_admin")
    .eq("user_id", user.id)
    .single()

  if (!membro?.is_admin) redirect("/inicio")

  // 2. Busca o nome do terreiro para a mensagem do WhatsApp
  const { data: terreiro } = await supabase
    .from("terreiros")
    .select("nome")
    .eq("id", membro.terreiro_id)
    .single()

  // 3. Busca os tipos de atendimento
  const { data: tipos } = await supabase
    .from("tipos_atendimento")
    .select("*")
    .eq("terreiro_id", membro.terreiro_id)
    .order("nome")

  // 4. Busca os agendamentos futuros
  const { data: agendamentos } = await supabase
    .from("agendamentos")
    .select(`
      *,
      consulentes (nome, telefone),
      tipos_atendimento (nome, duracao_minutos)
    `)
    .eq("terreiro_id", membro.terreiro_id)
    .gte("data_hora_inicio", new Date().toISOString())
    .order("data_hora_inicio", { ascending: true })

  // 5. Busca a lista de consulentes ativos
  const { data: consulentes } = await supabase
    .from("consulentes")
    .select("id, nome")
    .eq("terreiro_id", membro.terreiro_id)
    .eq("ativo", true)
    .order("nome")

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      
      {/* 👇 CABEÇALHO COM O BOTÃO DO CALENDÁRIO */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-amber-800">Agenda de Atendimentos</h1>
          <p className="text-muted-foreground">Gerencie passes, consultas e tratamentos de cura.</p>
        </div>
        
        <Link href="/agenda/calendario">
          <Button variant="outline" className="gap-2">
            <CalendarDays className="h-4 w-4" />
            Ver Calendário
          </Button>
        </Link>
      </div>

      <AgendaAdmin 
        terreiroId={membro.terreiro_id} 
        terreiroNome={terreiro?.nome || "Terreiro"} 
        tiposIniciais={tipos || []} 
        agendamentosIniciais={agendamentos || []} 
        consulentesIniciais={consulentes || []} 
      />
    </div>
  )
}