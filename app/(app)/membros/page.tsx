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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Membros</h1>
        <p className="text-muted-foreground">
          Gerencie médiuns, cambones e apoiadores do terreiro
        </p>
      </div>

      <ListaMembros membrosIniciais={membros ?? []} />
    </div>
  )
}