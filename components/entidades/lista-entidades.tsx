"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Sparkles } from "lucide-react"
import { FormEntidade } from "./form-entidade"

type Entidade = {
  id: string
  nome: string
  linha: string | null
  ativo: boolean
  observacoes: string | null
}

export function ListaEntidades({
  entidadesIniciais,
}: {
  entidadesIniciais: Entidade[]
}) {
  const [entidades, setEntidades] = useState(entidadesIniciais)
  const [busca, setBusca] = useState("")
  const [filtroLinha, setFiltroLinha] = useState<string>("todas")
  const [modalAberto, setModalAberto] = useState(false)

  const linhasUnicas = useMemo(() => {
    const set = new Set<string>()
    entidades.forEach((e) => {
      if (e.linha) set.add(e.linha)
    })
    return Array.from(set).sort()
  }, [entidades])

  const filtradas = useMemo(() => {
    return entidades.filter((e) => {
      if (!e.ativo) return false
      if (filtroLinha !== "todas" && e.linha !== filtroLinha) return false
      if (busca) {
        const b = busca.toLowerCase()
        return (
          e.nome.toLowerCase().includes(b) ||
          (e.linha?.toLowerCase().includes(b) ?? false)
        )
      }
      return true
    })
  }, [entidades, busca, filtroLinha])

  function handleCriada(nova: Entidade) {
    setEntidades((prev) =>
      [...prev, nova].sort((a, b) => a.nome.localeCompare(b.nome))
    )
    setModalAberto(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-1 gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou linha..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-9"
            />
          </div>
          <select
            value={filtroLinha}
            onChange={(e) => setFiltroLinha(e.target.value)}
            className="border rounded-md px-3 text-sm bg-background"
          >
            <option value="todas">Todas as linhas</option>
            {linhasUnicas.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={() => setModalAberto(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nova entidade
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtradas.length}{" "}
        {filtradas.length === 1 ? "entidade ativa" : "entidades ativas"}
      </div>

      {filtradas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <Sparkles className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {entidades.length === 0
              ? "Nenhuma entidade cadastrada ainda."
              : "Nenhuma entidade encontrada com esses filtros."}
          </p>
          {entidades.length === 0 && (
            <Button onClick={() => setModalAberto(true)} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeira entidade
            </Button>
          )}
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Nome</th>
                <th className="text-left p-3 font-medium">Linha</th>
                <th className="text-left p-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((e) => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">{e.nome}</td>
                  <td className="p-3">
                    {e.linha ? (
                      <Badge variant="outline">{e.linha}</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    {e.ativo ? (
                      <Badge variant="secondary">Ativa</Badge>
                    ) : (
                      <Badge variant="outline">Inativa</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormEntidade
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvo={handleCriada}
      />
    </div>
  )
}