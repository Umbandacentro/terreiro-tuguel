"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function cancelarMinhaReserva(reservaId: string) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return { ok: false, erro: "Não autenticado" }

    // Busca o consulente para garantir que a reserva pertence a ele
    const { data: consulente } = await supabase
      .from("consulentes")
      .select("id")
      .eq("user_id", user.id)
      .single()

    if (!consulente) return { ok: false, erro: "Consulente não encontrado" }

    // Deleta a reserva (apenas se for do consulente logado)
    const { error } = await supabase
      .from("reservas")
      .delete()
      .eq("id", reservaId)
      .eq("consulente_id", consulente.id)

    if (error) return { ok: false, erro: error.message }

    revalidatePath("/minhas-reservas")
    return { ok: true }
  } catch (err: any) {
    return { ok: false, erro: err.message }
  }
}