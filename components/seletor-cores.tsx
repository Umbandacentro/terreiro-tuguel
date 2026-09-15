"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { X, Palette } from "lucide-react"
import { CORES_CONHECIDAS, corParaHex, isCorClara, estiloCor } from "@/lib/cores"

export function SeletorCores({
  label,
  value,
  onChange,
  placeholder = "Ex: azul escuro, vermelho",
  ajuda = "Separe múltiplas cores por vírgula ou escolha na paleta",
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  ajuda?: string
}) {
  const [popoverAberto, setPopoverAberto] = useState(false)

  const cores = value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0)

  function adicionarCor(cor: string) {
    if (cores.map((c) => c.toLowerCase()).includes(cor.toLowerCase())) return
    const novaLista = [...cores, cor].join(", ")
    onChange(novaLista)
    setPopoverAberto(false)
  }

  function removerCor(index: number) {
    const novaLista = cores.filter((_, i) => i !== index).join(", ")
    onChange(novaLista)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <Popover open={popoverAberto} onOpenChange={setPopoverAberto}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <Palette className="h-4 w-4 mr-2" />
              Paleta
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-3" align="end">
            <p className="text-xs text-muted-foreground mb-2">
              Clique numa cor para adicionar
            </p>
            <div className="grid grid-cols-6 gap-2">
              {Object.entries(CORES_CONHECIDAS).map(([nome, hex]) => (
                <button
                  key={nome}
                  type="button"
                  title={nome}
                  onClick={() => adicionarCor(nome)}
                  className="w-8 h-8 rounded border-2 hover:scale-110 transition-transform"
                  style={{
                    backgroundColor: hex,
                    borderColor: isCorClara(hex) ? "#d1d5db" : hex,
                  }}
                />
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />

      {cores.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {cores.map((cor, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 rounded-full border pl-1 pr-2 py-1 text-xs"
              style={estiloCor(cor)}
            >
              <button
                type="button"
                onClick={() => removerCor(i)}
                className="rounded-full hover:bg-black/10 p-0.5"
                title="Remover"
              >
                <X className="h-3 w-3" />
              </button>
              <span>{cor}</span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">{ajuda}</p>
    </div>
  )
}