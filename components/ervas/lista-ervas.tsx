"use client"

import { useState } from "react"
import { ERVAS, type Erva } from "@/lib/dados-ervas"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

const FINALIDADES = [
  "Todas",
  "Amor",
  "Proteção",
  "Cura",
  "Prosperidade",
  "Limpeza",
  "Sabedoria",
  "Paz",
  "Fertilidade",
  "Adivinhação",
]

export function ListaErvas() {
  const [busca, setBusca] = useState("")
  const [filtro, setFiltro] = useState("Todas")

  const ervasFiltradas = ERVAS.filter((erva) => {
    const matchBusca = erva.nome.toLowerCase().includes(busca.toLowerCase())
    const matchFiltro =
      filtro === "Todas" || erva.finalidades.includes(filtro)
    return matchBusca && matchFiltro
  })

  return (
    <div className="space-y-4">
      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar erva pelo nome..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="pl-9 h-11"
        />
      </div>

      {/* Filtros por finalidade */}
      <div className="flex flex-wrap gap-2">
        {FINALIDADES.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiltro(f)}
            className={cn(
              "px-3 py-1.5 rounded-full text-sm font-medium transition-colors border",
              filtro === f
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-white text-muted-foreground border-border hover:bg-amber-50 hover:border-amber-300"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Lista */}
      {ervasFiltradas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center">
          <p className="text-muted-foreground">Nenhuma erva encontrada.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ervasFiltradas.map((erva) => (
            <Card key={erva.nome}>
              <CardContent className="p-4 space-y-2">
                <h3 className="font-bold text-lg text-amber-800">{erva.nome}</h3>
                <div className="flex flex-wrap gap-1">
                  {erva.finalidades.map((f) => (
                    <Badge key={f} variant="secondary" className="text-xs">
                      {f}
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {erva.descricao}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}