"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { criarTerreiro } from "@/lib/actions/onboarding"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Loader2, Check, LayoutTemplate, PaintBucket } from "lucide-react"
// Cores centralizadas no arquivo palheta.ts
import { PALETA_CORES, OPCOES_MENU, OPCOES_FUNDO } from "@/lib/palheta"

export default function CriarTerreiroPage() {
  const router = useRouter()
  const [carregando, setCarregando] = useState(false)

  const [formData, setFormData] = useState({
    nomeTerreiro: "",
    nomeAdmin: "",
    email: "",
    senha: "",
    corPrimaria: "#d97706",
    corMenu: "",
    corFundo: "#fffbeb",
    importarOrixas: true,
    importarEntidades: true,
    importarPontos: false,
    importarTiposGira: true,
    importarLoja: true,
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setCarregando(true)

    const res = await criarTerreiro(formData)
    setCarregando(false)

    if (res.ok) {
      toast.success("Terreiro criado com sucesso!")
      setFormData({ ...formData, nomeTerreiro: "", nomeAdmin: "", email: "", senha: "" })
    } else {
      toast.error(res.erro)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Painel do Super Admin</CardTitle>
          <CardDescription>
            Crie um novo terreiro, defina as cores e os dados iniciais.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome do Terreiro</Label>
                <Input
                  required
                  placeholder="Ex: Luz Divina"
                  value={formData.nomeTerreiro}
                  onChange={(e) => setFormData({ ...formData, nomeTerreiro: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Nome do Admin</Label>
                <Input
                  required
                  placeholder="Ex: Mestre Carlos"
                  value={formData.nomeAdmin}
                  onChange={(e) => setFormData({ ...formData, nomeAdmin: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>E-mail de Acesso</Label>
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
                  placeholder="Mínimo 6"
                  minLength={6}
                  value={formData.senha}
                  onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                />
              </div>
            </div>

            {/* 🎨 CORES */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Cor Principal</Label>
                <div className="flex flex-wrap gap-1.5">
                  {PALETA_CORES.map((cor) => (
                    <button
                      key={cor.valor}
                      type="button"
                      onClick={() => setFormData({ ...formData, corPrimaria: cor.valor })}
                      className={`h-7 w-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                        formData.corPrimaria === cor.valor ? "ring-2 ring-offset-1 ring-black" : ""
                      }`}
                      style={{ backgroundColor: cor.valor }}
                    >
                      {formData.corPrimaria === cor.valor && <Check className="h-3 w-3 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold flex items-center gap-1">
                  <LayoutTemplate className="h-3 w-3" /> Cor do Menu
                </Label>
                <select
                  value={formData.corMenu}
                  onChange={(e) => setFormData({ ...formData, corMenu: e.target.value })}
                  className="w-full h-9 text-xs border rounded px-2 bg-background focus:ring-primary focus:border-primary"
                >
                  {OPCOES_MENU.map((opt) => (
                    <option key={opt.valor} value={opt.valor}>{opt.nome}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold flex items-center gap-1">
                  <PaintBucket className="h-3 w-3" /> Cor de Fundo
                </Label>
                <select
                  value={formData.corFundo}
                  onChange={(e) => setFormData({ ...formData, corFundo: e.target.value })}
                  className="w-full h-9 text-xs border rounded px-2 bg-background focus:ring-primary focus:border-primary"
                >
                  {OPCOES_FUNDO.map((opt) => (
                    <option key={opt.valor} value={opt.valor}>{opt.nome}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 📦 MÓDULO DE IMPORTAÇÃO (TEMPLATE) */}
            <div className="border p-4 rounded-md space-y-3 bg-muted/50 mt-4">
              <Label className="font-semibold text-primary text-sm">
                Dados Iniciais (Template)
              </Label>
              <p className="text-xs text-muted-foreground mb-2">
                Marque o que deseja copiar do Terreiro Modelo para o novo cliente.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.importarOrixas}
                    onChange={(e) => setFormData({ ...formData, importarOrixas: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 accent-primary"
                  />
                  <span>Orixás</span>
                </label>
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.importarEntidades}
                    onChange={(e) => setFormData({ ...formData, importarEntidades: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 accent-primary"
                  />
                  <span>Entidades</span>
                </label>
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.importarPontos}
                    onChange={(e) => setFormData({ ...formData, importarPontos: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 accent-primary"
                  />
                  <span>Pontos Cantados</span>
                </label>
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.importarTiposGira}
                    onChange={(e) => setFormData({ ...formData, importarTiposGira: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 accent-primary"
                  />
                  <span>Tipos de Gira</span>
                </label>
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.importarLoja}
                    onChange={(e) => setFormData({ ...formData, importarLoja: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 accent-primary"
                  />
                  <span>Loja (Cat + Prod)</span>
                </label>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 mt-2 text-white"
              style={{ backgroundColor: formData.corPrimaria }}
              disabled={carregando}
            >
              {carregando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {carregando ? "Criando..." : "Criar Terreiro com Template"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}