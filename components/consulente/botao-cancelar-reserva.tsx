"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { cancelarMinhaReserva } from "@/lib/actions/reservas"
import { toast } from "sonner"
import { Loader2, Trash2 } from "lucide-react"

export function BotaoCancelarReserva({ reservaId }: { reservaId: string }) {
  const [cancelando, setCancelando] = useState(false)

  async function handleCancelar() {
    if (!confirm("Tem certeza que deseja EXCLUIR esta reserva? A vaga será liberada para outra pessoa.")) {
      return
    }

    setCancelando(true)
    const res = await cancelarMinhaReserva(reservaId)
    setCancelando(false)

    if (res.ok) {
      toast.success("Reserva excluída com sucesso!")
    } else {
      // 🆕 Mostra o erro real na tela para a gente saber o que houve
      toast.error("Erro ao excluir: " + (res.erro ?? "Erro desconhecido"))
      console.error("Erro no cancelamento:", res.erro)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCancelar}
      disabled={cancelando}
      className="text-red-600 hover:text-red-700 hover:bg-red-50"
    >
      {cancelando ? (
        <Loader2 className="h-4 w-4 animate-spin mr-1" />
      ) : (
        <Trash2 className="h-4 w-4 mr-1" />
      )}
      Excluir
    </Button>
  )
}