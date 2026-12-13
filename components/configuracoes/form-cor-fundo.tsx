"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { salvarCorFundo } from "@/lib/actions/configuracoes"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Check, PaintBucket } from "lucide-react"
// 🆕 Importando as opções centrais
import { OPCOES_FUNDO } from "@/lib/palheta"

export function FormCorFundo({ inicial }: { inicial: string }) {
  const [cor, setCor] = useState(inicial || "#fffbeb")
  const [salvando, setSalvando] = useState(false)
  const router = useRouter()

  async function handleSalvar() {
    setSalvando(true)
    const res = await salvarCorFundo(cor)
    setSalvando(false)

    if (res.ok) {
      toast.success("Cor de fundo atualizada!")
      router.refresh()
    } else {
      toast.error(res.erro ?? "Erro ao salvar")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 mb-4">
        <div className="rounded-full bg-primary/10 p-2 shrink-0">
          <PaintBucket className="h-5 w-5 text-primary" />
        </div>
        <div>
          <Label className="font-semibold">Cor de Fundo</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Altere o tom das telas do sistema (toque em uma cor para selecionar).
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        {OPCOES_FUNDO.map((item) => (
          <button
            key={item.nome}
            type="button"
            onClick={() => setCor(item.valor)}
            className={`h-10 px-4 rounded-md flex items-center gap-2 text-sm text-black border-2 transition-all shadow-sm ${
              cor === item.valor 
                ? "ring-2 ring-primary ring-offset-2 border-primary font-medium" 
                : "border-gray-300 hover:border-gray-400 hover:shadow-md"
            }`}
            style={{ backgroundColor: item.valor }}
          >
            {cor === item.valor && <Check className="h-4 w-4 text-primary" />}
            {item.nome}
          </button>
        ))}
      </div>

      <Button onClick={handleSalvar} disabled={salvando} className="bg-primary hover:bg-primary/90 text-primary-foreground">
        {salvando ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
        Salvar Cor de Fundo
      </Button>
    </div>
  )
}