import { createClient } from "@/lib/supabase/server"
import { ListaMembros } from "@/components/membros/lista-membros"

export default async function MembrosPage() {
  const supabase = await createClient()

  const { data: membros } = await supabase
    .from("membros")
    .select(`
      id,
      nome,
      email,
      telefone,
      sexo,
      cep,
      logradouro,
      numero,
      complemento,
      bairro,
      cidade,
      estado,
      is_admin,
      ativo,
      pode_incorporar,
      pode_cambonear
    `)
    .order("nome", { ascending: true })

  return (
    // 🆕 Removemos o título e o subtítulo daqui. O conteúdo já começa direto na lista.
    <div className="space-y-6">
      <ListaMembros membrosIniciais={membros ?? []} />
    </div>
  )
}