"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { salvarCorMenu } from "@/lib/actions/configuracoes"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Check, LayoutTemplate } from "lucide-react"
// 🆕 Importando as opções centrais
import { OPCOES_MENU } from "@/lib/palheta"

export function FormCorMenu({ inicial }: { inicial: string }) {
  const [cor, setCor] = useState(inicial || "")
  const [salvando, setSalvando] = useState(false)
  const router = useRouter()

  async function handleSalvar() {
    setSalvando(true)
    const res = await salvarCorMenu(cor)
    setSalvando(false)

    if (res.ok) {
      toast.success("Cor do menu atualizada!")
      router.refresh()
    } else {
      toast.error(res.erro ?? "Erro ao salvar")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 mb-4">
        <div className="rounded-full bg-primary/10 p-2 shrink-0">
          <LayoutTemplate className="h-5 w-5 text-primary" />
        </div>
        <div>
          <Label className="font-semibold">Cor do Menu e Cabeçalho</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Escolha uma cor de fundo escura para o menu lateral e o topo.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        {OPCOES_MENU.map((item) => (
          <button
            key={item.nome}
            type="button"
            onClick={() => setCor(item.valor)}
            className={`h-10 px-4 rounded-md flex items-center gap-2 text-sm border-2 transition-all shadow-sm ${
              cor === item.valor ? "ring-2 ring-primary ring-offset-2 font-medium" : "hover:opacity-90"
            } ${!item.valor ? "bg-muted text-foreground border-gray-300" : "text-white border-transparent"}`}
            style={item.valor ? { backgroundColor: item.valor } : {}}
          >
            {cor === item.valor && <Check className="h-4 w-4" />}
            {item.nome}
          </button>
        ))}
      </div>

      <Button onClick={handleSalvar} disabled={salvando} className="bg-primary hover:bg-primary/90 text-primary-foreground">
        {salvando ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
        Salvar Cor do Menu
      </Button>
    </div>
  )
}