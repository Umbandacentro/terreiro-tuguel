"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { criarTerreiro } from "@/lib/actions/onboarding"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export default function CriarTerreiroPage() {
  const router = useRouter()
  const [carregando, setCarregando] = useState(false)
  const [formData, setFormData] = useState({
    nomeTerreiro: "",
    nomeAdmin: "",
    email: "",
    senha: ""
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setCarregando(true)

    const res = await criarTerreiro(formData)
    setCarregando(false)

    if (res.ok) {
      toast.success("Terreiro criado com sucesso! Envie o login para o cliente.")
      // Limpa o form após o sucesso
      setFormData({ nomeTerreiro: "", nomeAdmin: "", email: "", senha: "" })
    } else {
      toast.error(res.erro)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Painel do Super Admin</CardTitle>
          <CardDescription>
            Crie um novo terreiro e o acesso do administrador dele.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nome do Terreiro</Label>
              <Input 
                required 
                placeholder="Ex: Terreiro de Umbanda Luz Divina"
                value={formData.nomeTerreiro}
                onChange={(e) => setFormData({ ...formData, nomeTerreiro: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Nome do Admin (Cliente)</Label>
              <Input 
                required 
                placeholder="Ex: Mestre Carlos"
                value={formData.nomeAdmin}
                onChange={(e) => setFormData({ ...formData, nomeAdmin: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>E-mail de Acesso do Cliente</Label>
              <Input 
                required 
                type="email" 
                placeholder="cliente@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Senha Inicial</Label>
              <Input 
                required 
                type="password" 
                placeholder="Mínimo 6 caracteres"
                minLength={6}
                value={formData.senha}
                onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
              />
            </div>

            <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700" disabled={carregando}>
              {carregando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {carregando ? "Criando..." : "Criar Terreiro"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}