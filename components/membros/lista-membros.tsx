"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Users } from "lucide-react"
import { FormMembro } from "./form-membro"

export type Membro = {
  id: string
  nome: string
  email: string | null
  telefone: string | null
  sexo: string | null
  cep: string | null
  is_admin: boolean
  ativo: boolean
  pode_incorporar: boolean
  pode_cambonear: boolean
}

export function ListaMembros({ membrosIniciais }: { membrosIniciais: Membro[] }) {
  const [membros, setMembros] = useState(membrosIniciais)
  const [busca, setBusca] = useState("")
  const [modalAberto, setModalAberto] = useState(false)

  const filtrados = useMemo(() => {
    return membros
      .filter((m) => {
        if (!m.ativo) return false
        if (busca.trim()) {
          const b = busca.toLowerCase()
          return m.nome.toLowerCase().includes(b)
        }
        return true
      })
      .sort((a, b) => a.nome.localeCompare(b.nome))
  }, [membros, busca])

  function handleCriado(novo: Membro) {
    setMembros((prev) => [...prev, novo])
    setModalAberto(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={() => setModalAberto(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length} {filtrados.length === 1 ? "membro" : "membros"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center">
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Nenhum membro encontrado</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium text-muted-foreground">Nome</th>
                <th className="text-left p-3 font-medium text-muted-foreground">E-mail</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Telefone</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Admin</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((m) => (
                <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium">{m.nome}</td>
                  <td className="p-3 text-muted-foreground">{m.email || "-"}</td>
                  <td className="p-3 text-muted-foreground">{m.telefone || "-"}</td>
                  <td className="p-3">
                    {m.is_admin ? (
                      <Badge>Admin</Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormMembro
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvo={handleCriado}
      />
    </div>
  )
}