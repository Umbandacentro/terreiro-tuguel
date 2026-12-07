"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export type SobreInput = {
  titulo: string
  historia: string
  imagem_url: string | null
  imagem_storage_path: string | null
}

export async function salvarSobre(
  input: SobreInput
): Promise<{ ok: boolean; erro?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, erro: "Não autenticado" }

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) return { ok: false, erro: "Terreiro não encontrado" }

  const { error } = await supabase
    .from("sobre_terreiro")
    .upsert(
      {
        terreiro_id: terreiroId,
        titulo: input.titulo.trim() || null,
        historia: input.historia.trim() || null,
        imagem_url: input.imagem_url,
        imagem_storage_path: input.imagem_storage_path,
        atualizado_em: new Date().toISOString(),
      },
      { onConflict: "terreiro_id" }
    )

  if (error) return { ok: false, erro: error.message }

  revalidatePath("/sobre")
  revalidatePath("/configuracoes")
  return { ok: true }
}