"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, HeartHandshake, Star, Pencil, KeyRound } from "lucide-react"
import { FormConsulente } from "./form-consulente"
import { ModalResetarSenha } from "./modal-resetar-senha"

export type Consulente = {
  id: string
  nome: string
  email: string | null
  telefone: string | null
  sexo: string | null
  cep: string | null
  logradouro: string | null
  numero: string | null
  complemento: string | null
  bairro: string | null
  cidade: string | null
  estado: string | null
  data_nascimento: string | null
  prioridade: boolean
  motivo_prioridade: string | null
  is_membro: boolean
  consentimento_lgpd: boolean
  consentimento_nivel: string | null
  ativo: boolean
}

const LABEL_MOTIVO: Record<string, string> = {
  idoso: "Idoso",
  gestante: "Gestante",
  pcd: "PCD",
  outro: "Prioritário",
}

const LABEL_LGPD: Record<string, string> = {
  completo: "Completo",
  parcial: "Parcial",
  negado: "Negado",
}

const CORES_LGPD: Record<string, string> = {
  completo: "bg-green-100 text-green-800 border-green-300",
  parcial: "bg-amber-100 text-amber-800 border-amber-300",
  negado: "bg-red-100 text-red-800 border-red-300",
}

export function ListaConsulentes({
  consulentesIniciais,
}: {
  consulentesIniciais: Consulente[]
}) {
  const [consulentes, setConsulentes] = useState(consulentesIniciais)
  const [busca, setBusca] = useState("")
  const [filtroTipo, setFiltroTipo] = useState<"todos" | "externos" | "membros">(
    "todos"
  )
  const [modalAberto, setModalAberto] = useState(false)
  const [consulenteEditando, setConsulenteEditando] =
    useState<Consulente | null>(null)
  const [consulenteResetando, setConsulenteResetando] =
    useState<Consulente | null>(null)

  const filtrados = useMemo(() => {
    return consulentes.filter((c) => {
      if (!c.ativo) return false
      if (filtroTipo === "externos" && c.is_membro) return false
      if (filtroTipo === "membros" && !c.is_membro) return false
      if (busca) {
        const b = busca.toLowerCase()
        return (
          c.nome.toLowerCase().includes(b) ||
          (c.email?.toLowerCase().includes(b) ?? false) ||
          (c.telefone?.includes(busca) ?? false)
        )
      }
      return true
    })
  }, [consulentes, busca, filtroTipo])

  function handleSalvo(novo: Consulente, editando: boolean) {
    if (editando) {
      setConsulentes((prev) =>
        prev
          .map((c) => (c.id === novo.id ? novo : c))
          .sort((a, b) => a.nome.localeCompare(b.nome))
      )
    } else {
      setConsulentes((prev) =>
        [...prev, novo].sort((a, b) => a.nome.localeCompare(b.nome))
      )
    }
    setModalAberto(false)
    setConsulenteEditando(null)
  }

  function handleEditar(c: Consulente) {
    setConsulenteEditando(c)
    setModalAberto(true)
  }

  function handleNovo() {
    setConsulenteEditando(null)
    setModalAberto(true)
  }

  function handleFechar() {
    setModalAberto(false)
    setConsulenteEditando(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex flex-1 gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, e-mail ou telefone..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="pl-9"
            />
          </div>
          <select
            value={filtroTipo}
            onChange={(e) =>
              setFiltroTipo(e.target.value as typeof filtroTipo)
            }
            className="border rounded-md px-3 text-sm bg-background"
          >
            <option value="todos">Todos</option>
            <option value="externos">Externos</option>
            <option value="membros">Membros</option>
          </select>
        </div>

        <Button onClick={handleNovo}>
          <Plus className="h-4 w-4 mr-2" />
          Novo consulente
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length}{" "}
        {filtrados.length === 1 ? "consulente" : "consulentes"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <HeartHandshake className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {consulentes.length === 0
              ? "Nenhum consulente cadastrado ainda."
              : "Nenhum consulente encontrado com esses filtros."}
          </p>
          {consulentes.length === 0 && (
            <Button onClick={handleNovo} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeiro consulente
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
                <th className="text-left p-3 font-medium">Nascimento</th>
                <th className="text-left p-3 font-medium">Prioridade</th>
                <th className="text-left p-3 font-medium">LGPD</th>
                <th className="text-right p-3 font-medium w-24">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">
                    <div className="flex items-center gap-2">
                      {c.nome}
                      {c.is_membro && (
                        <Badge variant="secondary" className="text-xs">
                          Membro
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {c.email ?? "—"}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {c.telefone ?? "—"}
                  </td>
                  <td className="p-3">{c.sexo ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">
                    {c.data_nascimento
                      ? new Date(c.data_nascimento).toLocaleDateString("pt-BR")
                      : "—"}
                  </td>
                  <td className="p-3">
                    {c.prioridade ? (
                      <Badge className="bg-amber-500 text-white gap-1">
                        <Star className="h-3 w-3 fill-white" />
                        {c.motivo_prioridade
                          ? LABEL_MOTIVO[c.motivo_prioridade] ?? "Prioritário"
                          : "Prioritário"}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    <Badge
                      variant="outline"
                      className={
                        CORES_LGPD[c.consentimento_nivel ?? "negado"] ?? ""
                      }
                    >
                      {LABEL_LGPD[c.consentimento_nivel ?? "negado"] ?? "—"}
                    </Badge>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setConsulenteResetando(c)}
                        title="Resetar senha"
                      >
                        <KeyRound className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditar(c)}
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormConsulente
        aberto={modalAberto}
        onFechar={handleFechar}
        onSalvo={handleSalvo}
        consulenteParaEditar={consulenteEditando}
      />

      <ModalResetarSenha
        aberto={!!consulenteResetando}
        onFechar={() => setConsulenteResetando(null)}
        consulente={consulenteResetando}
      />
    </div>
  )
}