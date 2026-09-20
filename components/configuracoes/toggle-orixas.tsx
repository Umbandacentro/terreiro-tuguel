"use client"

import { useState, useTransition } from "react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Sun } from "lucide-react"
import { atualizarOrixasVisiveis } from "@/app/(app)/configuracoes/actions"

export function ToggleOrixas({ inicial }: { inicial: boolean }) {
  const [ativo, setAtivo] = useState(inicial)
  const [pendente, startTransition] = useTransition()

  function handleToggle(novo: boolean) {
    setAtivo(novo)
    startTransition(async () => {
      const res = await atualizarOrixasVisiveis(novo)
      if (res.ok) {
        toast.success(
          novo
            ? "Consulentes agora veem a lista de orixás"
            : "Lista de orixás oculta para consulentes"
        )
      } else {
        setAtivo(!novo) // reverte
        toast.error(res.erro ?? "Erro ao salvar")
      }
    })
  }

  return (
    <div className="flex items-start justify-between gap-4 p-4 border rounded-lg bg-card">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-amber-100 p-2 shrink-0">
          <Sun className="h-5 w-5 text-amber-700" />
        </div>
        <div>
          <Label
            htmlFor="toggle-orixas"
            className="font-semibold cursor-pointer"
          >
            Exibir orixás para consulentes
          </Label>
          <p className="text-sm text-muted-foreground mt-1">
            Quando ativado, consulentes logados veem a lista de orixás do
            terreiro no menu. Nunca é exibido para visitantes anônimos.
          </p>
        </div>
      </div>
      <div className="shrink-0 mt-1">
        {pendente ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <Switch
            id="toggle-orixas"
            checked={ativo}
            onCheckedChange={handleToggle}
          />
        )}
      </div>
    </div>
  )
}