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

  if (!consulente) redirect("/inicio") // Se não for consulente, volta pra home

  // Define o horário de corte: Agora + 2 horas (Regra de antecedência)
  const agora = new Date()
  const dataCorte = new Date(agora.getTime() + 2 * 60 * 60 * 1000) // Adiciona 2 horas

  // Pega os agendamentos vagos (pendentes) que estão a mais de 2h de distância
  const { data: horariosVagos } = await supabase
    .from("agendamentos")
    .select(`
      id, data_hora_inicio, data_hora_fim,
      tipos_atendimento (id, nome, duracao_minutos)
    `)
    .eq("terreiro_id", consulente.terreiro_id)
    .eq("status", "pendente")
    .is("consulente_id", null)
    .gte("data_hora_inicio", dataCorte.toISOString()) // 👈 Filtro das 2 horas
    .order("data_hora_inicio", { ascending: true })

  // Pega os agendamentos que esse consulente já fez
  const { data: meusAgendamentos } = await supabase
    .from("agendamentos")
    .select(`
      id, data_hora_inicio, status,
      tipos_atendimento (nome)
    `)
    .eq("consulente_id", consulente.id)
    .gte("data_hora_inicio", agora.toISOString())
    .order("data_hora_inicio", { ascending: true })

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-amber-800">Agendar Atendimento</h1>
          <p className="text-muted-foreground">Escolha um horário disponível para seu passe ou consulta.</p>
          <p className="text-xs text-amber-600 mt-1">
            * Agendamentos permitidos apenas com 2 horas de antecedência.
          </p>
        </div>
        <Link href="/inicio">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>
      </div>

      <AgendarConsultas 
        consulenteId={consulente.id} 
        horariosVagos={horariosVagos || []} 
        meusAgendamentos={meusAgendamentos || []}
      />
    </div>
  )
}