import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function MembrosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Membros</h1>
        <p className="text-muted-foreground">Gerencie médiuns, cambones e apoiadores</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Lista de membros</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Em construção...</p>
        </CardContent>
      </Card>
    </div>
  )
}