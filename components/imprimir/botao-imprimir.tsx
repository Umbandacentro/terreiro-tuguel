"use client"

import { Printer } from "lucide-react"

export function BotaoImprimir() {
  function handleImprimir() {
    window.print()
  }

  return (
    <button type="button" onClick={handleImprimir} className="imprimir-btn">
      <Printer size={16} />
      Imprimir / Salvar PDF
    </button>
  )
}