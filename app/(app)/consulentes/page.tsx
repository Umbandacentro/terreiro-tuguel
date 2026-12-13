import { createClient } from "@/lib/supabase/server"
import { ListaConsulentes } from "@/components/consulentes/lista-consulentes"

export default async function ConsulentesPage() {
  const supabase = await createClient()

  const { data: consulentes } = await supabase
    .from("consulentes")
    .select(
      "id, nome, email, telefone, sexo, cep, logradouro, numero, complemento, bairro, cidade, estado, data_nascimento, prioridade, motivo_prioridade, is_membro, consentimento_lgpd, consentimento_nivel, ativo, created_at"
    )
    .order("nome", { ascending: true })

  return (
    <div className="space-y-6">
      

      <ListaConsulentes consulentesIniciais={consulentes ?? []} />
    </div>
  )
}