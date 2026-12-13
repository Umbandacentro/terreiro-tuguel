"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { salvarCorTerreiro } from "@/lib/actions/configuracoes"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Check, Palette } from "lucide-react"
// 🆕 Importando a paleta central
import { PALETA_CORES } from "@/lib/palheta"

export function FormCorTerreiro({ inicial }: { inicial: string }) {
  const [cor, setCor] = useState(inicial || "#d97706")
  const [salvando, setSalvando] = useState(false)
  const router = useRouter()

  async function handleSalvar() {
    setSalvando(true)
    const res = await salvarCorTerreiro(cor)
    setSalvando(false)

    if (res.ok) {
      toast.success("Cor principal atualizada!")
      router.refresh()
    } else {
      toast.error(res.erro ?? "Erro ao salvar")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 mb-4">
        <div className="rounded-full bg-primary/10 p-2 shrink-0">
          <Palette className="h-5 w-5 text-primary" />
        </div>
        <div>
          <Label className="font-semibold">Cor Principal</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Escolha a cor que melhor representa o seu terreiro (botões, ícones e tags).
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {PALETA_CORES.map((item) => (
          <button
            key={item.valor}
            type="button"
            onClick={() => setCor(item.valor)}
            className={`h-10 w-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
              cor === item.valor ? "ring-2 ring-offset-2 ring-black" : ""
            }`}
            style={{ backgroundColor: item.valor }}
            title={item.nome}
          >
            {cor === item.valor && <Check className="h-5 w-5 text-white" />}
          </button>
        ))}
      </div>

      <Button onClick={handleSalvar} disabled={salvando} style={{ backgroundColor: cor }} className="text-white">
        {salvando ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
        Salvar Cor Principal
      </Button>
    </div>
  )
}