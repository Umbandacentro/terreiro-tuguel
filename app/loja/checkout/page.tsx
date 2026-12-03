import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { CheckoutClient } from './checkout-client'

export const metadata: Metadata = { title: 'Checkout | Loja' }

export default async function CheckoutPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Busca o telefone do consulente no banco de dados
  let telefone = ''
  if (user) {
    const { data: consulente } = await supabase
      .from('consulentes')
      .select('telefone')
      .eq('user_id', user.id)
      .maybeSingle()
      
    if (consulente?.telefone) {
      telefone = consulente.telefone
    }
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px 16px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1F3D2C', marginBottom: '24px' }}>
        Finalizar Compra
      </h1>
      <CheckoutClient userEmail={user?.email || ''} userTelefone={telefone} />
    </div>
  )
}