"use client"

import { useState } from "react"
import { salvarNomeTerreiro } from "@/lib/actions/configuracoes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Save, Home } from "lucide-react"

export function FormNomeTerreiro({ inicial }: { inicial: string }) {
  const [nome, setNome] = useState(inicial)
  const [salvando, setSalvando] = useState(false)

  async function handleSalvar() {
    if (!nome.trim()) {
      toast.error("O nome não pode ficar vazio")
      return
    }

    setSalvando(true)
    const res = await salvarNomeTerreiro(nome)
    setSalvando(false)

    if (res.ok) {
      toast.success("Nome do terreiro atualizado!")
    } else {
      toast.error(res.erro ?? "Erro ao salvar")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 mb-4">
        <div className="rounded-full bg-amber-100 p-2 shrink-0">
          <Home className="h-5 w-5 text-amber-700" />
        </div>
        <div>
          <Label className="font-semibold">Nome do Terreiro</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Este nome aparece no menu lateral, na tela da TV e no rodapé.
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <Input 
          value={nome} 
          onChange={(e) => setNome(e.target.value)} 
          placeholder="Ex: Terreiro de Umbanda Só Toyota"
          className="h-11"
        />
        <Button onClick={handleSalvar} disabled={salvando} className="bg-amber-600 hover:bg-amber-700 h-11 px-6">
          {salvando ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Salvar
        </Button>
      </div>
    </div>
  )
}