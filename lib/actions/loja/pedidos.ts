'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function enviarComprovante(formData: FormData) {
  const supabase = await createClient()
  const adminClient = createAdminClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'Usuário não autenticado.' }

  const pedido_id = formData.get('pedido_id') as string
  const file = formData.get('comprovante') as File

  if (!pedido_id || !file || file.size === 0) {
    return { ok: false, error: 'Selecione uma imagem do comprovante.' }
  }

  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: 'A imagem deve ter no máximo 5MB.' }
  }

  try {
    const ext = file.name.split('.').pop()
    const fileName = `${pedido_id}/${Date.now()}.${ext}`

    // 1. Upload para o Storage
    const { error: uploadError } = await adminClient.storage
      .from('comprovantes')
      .upload(fileName, file, { contentType: file.type, upsert: true })

    if (uploadError) throw new Error(uploadError.message)

    const { data: { publicUrl } } = adminClient.storage.from('comprovantes').getPublicUrl(fileName)

    // 2. Salvar no banco
    const { error: dbError } = await adminClient
      .from('comprovantes_pix')
      .insert({
        pedido_id,
        imagem_url: publicUrl,
        status: 'pendente'
      })

    if (dbError) throw new Error(dbError.message)

    // Opcional: Mudar o status do pedido para "em_analise" se você tiver esse status
    
    revalidatePath(`/loja/pedido/${pedido_id}`) // ou pelo código
    return { ok: true }

  } catch (error: any) {
    return { ok: false, error: error.message }
  }
}