import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: membro, error } = await supabase
    .from('membros')
    .select('id, nome, is_admin, terreiro_id')
    .eq('user_id', user.id)
    .single()

  // DEBUG
  console.log('=== DEBUG DASHBOARD ===')
  console.log('user.id:', user.id)
  console.log('user.email:', user.email)
  console.log('membro:', membro)
  console.log('error:', error)
  console.log('=======================')

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Bem-vindo ao seu terreiro</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Logado com sucesso ✅</CardTitle>
            <CardDescription>O link mágico funcionou!</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><strong>E-mail:</strong> {user.email}</p>
            <p><strong>User ID:</strong> {user.id}</p>
            {membro ? (
              <>
                <p><strong>Nome:</strong> {membro.nome}</p>
                <p><strong>Admin:</strong> {membro.is_admin ? 'Sim' : 'Não'}</p>
                <p><strong>Terreiro ID:</strong> {membro.terreiro_id}</p>
              </>
            ) : (
              <>
                <p className="text-amber-600">
                  ⚠️ Usuário logado, mas sem registro em <code>membros</code>.
                </p>
                {error && (
                  <pre className="text-xs bg-red-50 dark:bg-red-950 p-2 rounded overflow-auto">
                    {JSON.stringify(error, null, 2)}
                  </pre>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}