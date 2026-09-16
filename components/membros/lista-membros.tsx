"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Users, Pencil } from "lucide-react"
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

export function ListaMembros({
  membrosIniciais,
}: {
  membrosIniciais: Membro[]
}) {
  const [membros, setMembros] = useState<Membro[]>(membrosIniciais)
  const [busca, setBusca] = useState("")
  const [modalAberto, setModalAberto] = useState(false)
  const [membroEditando, setMembroEditando] = useState<Membro | null>(null)

  const filtrados = useMemo(() => {
    return membros.filter((m) => {
      if (!m.ativo) return false
      if (busca) {
        const b = busca.toLowerCase()
        return (
          m.nome.toLowerCase().includes(b) ||
          (m.email?.toLowerCase().includes(b) ?? false) ||
          (m.telefone?.includes(busca) ?? false)
        )
      }
      return true
    })
  }, [membros, busca])

  function handleSalvo(novo: Membro, editando: boolean) {
    if (editando) {
      setMembros((prev) =>
        prev
          .map((m) => (m.id === novo.id ? novo : m))
          .sort((a, b) => a.nome.localeCompare(b.nome))
      )
    } else {
      setMembros((prev) =>
        [...prev, novo].sort((a, b) => a.nome.localeCompare(b.nome))
      )
    }
    setModalAberto(false)
    setMembroEditando(null)
  }

  function handleEditar(m: Membro) {
    setMembroEditando(m)
    setModalAberto(true)
  }

  function handleNovo() {
    setMembroEditando(null)
    setModalAberto(true)
  }

  function handleFechar() {
    setModalAberto(false)
    setMembroEditando(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, e-mail ou telefone..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>

        <Button onClick={handleNovo}>
          <Plus className="h-4 w-4 mr-2" />
          Novo membro
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length}{" "}
        {filtrados.length === 1 ? "membro ativo" : "membros ativos"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <Users className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {membros.length === 0
              ? "Nenhum membro cadastrado ainda."
              : "Nenhum membro encontrado com esses filtros."}
          </p>
          {membros.length === 0 && (
            <Button onClick={handleNovo} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeiro membro
            </Button>
          )}
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Nome</th>
                <th className="text-left p-3 font-medium">E-mail</th>
                <th className="text-left p-3 font-medium">Telefone</th>
                <th className="text-left p-3 font-medium">Sexo</th>
                <th className="text-left p-3 font-medium">Admin</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-right p-3 font-medium w-20">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((m) => (
                <tr key={m.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">{m.nome}</td>
                  <td className="p-3 text-muted-foreground">
                    {m.email ?? "—"}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {m.telefone ?? "—"}
                  </td>
                  <td className="p-3">{m.sexo ?? "—"}</td>
                  <td className="p-3">
                    {m.is_admin ? (
                      <Badge variant="default">Admin</Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    {m.ativo ? (
                      <Badge variant="secondary">Ativo</Badge>
                    ) : (
                      <Badge variant="outline">Inativo</Badge>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEditar(m)}
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormMembro
        aberto={modalAberto}
        onFechar={handleFechar}
        onSalvo={handleSalvo}
        membroParaEditar={membroEditando}
      />
    </div>
  )
}