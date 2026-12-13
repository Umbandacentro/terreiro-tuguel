"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  Search,
  Users,
  Pencil,
  MoreVertical,
  Trash2,
  Power,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { FormMembro } from "./form-membro"

export type Membro = {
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
  
  // 🆕 Novos estados de filtro
  const [filtroStatus, setFiltroStatus] = useState<"ativos" | "inativos" | "todos">("ativos")
  const [filtroFuncao, setFiltroFuncao] = useState<"todos" | "admin" | "medium" | "cambone">("todos")
  
  const [modalAberto, setModalAberto] = useState(false)
  const [membroEditando, setMembroEditando] = useState<Membro | null>(null)

  const filtrados = useMemo(() => {
    return membros.filter((m) => {
      // Filtro de Status
      if (filtroStatus === "ativos" && !m.ativo) return false
      if (filtroStatus === "inativos" && m.ativo) return false
      
      // 🆕 Filtro de Função
      if (filtroFuncao === "admin" && !m.is_admin) return false
      if (filtroFuncao === "medium" && !m.pode_incorporar) return false
      if (filtroFuncao === "cambone" && !m.pode_cambonear) return false

      // Filtro de Busca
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
  }, [membros, busca, filtroStatus, filtroFuncao])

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

  async function handleToggleAtivo(m: Membro) {
    const supabase = createClient()
    const { error } = await supabase
      .from("membros")
      .update({ ativo: !m.ativo })
      .eq("id", m.id)

    if (!error) {
      setMembros((prev) =>
        prev.map((x) => (x.id === m.id ? { ...x, ativo: !x.ativo } : x))
      )
    }
  }

  async function handleDeletar(m: Membro) {
    if (
      !confirm(
        `Tem certeza que quer DELETAR permanentemente "${m.nome}"?\n\nIsso vai remover:\n- Vínculos com entidades\n- Presença em giras\n- Registros de atendimentos\n\nNão pode ser desfeito.\n\nSe quiser só "afastar", use DESATIVAR.`
      )
    )
      return

    const supabase = createClient()
    const { error } = await supabase.from("membros").delete().eq("id", m.id)

    if (error) {
      alert("Erro ao deletar: " + error.message)
      return
    }

    setMembros((prev) => prev.filter((x) => x.id !== m.id))
  }

  function FuncoesBadges({ m }: { m: Membro }) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {m.is_admin && (
          <Badge className="bg-primary text-primary-foreground text-xs border-none">
            Admin
          </Badge>
        )}
        {m.pode_incorporar && (
          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-xs border-none">
            Médium
          </Badge>
        )}
        {m.pode_cambonear && (
          <Badge variant="outline" className="text-primary border-primary/30 text-xs">
            Cambone
          </Badge>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* 🆕 BARRA DE FILTROS EM UMA LINHA */}
      <div className="flex flex-col xl:flex-row gap-3 items-stretch xl:items-center bg-card p-2 rounded-lg border shadow-sm">
        
        {/* Busca */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, e-mail ou telefone..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 h-11 text-base border-none bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>

        {/* Filtros e Botão */}
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Filtro de Função */}
          <select
            value={filtroFuncao}
            onChange={(e) => setFiltroFuncao(e.target.value as any)}
            className="w-full sm:w-[160px] border rounded-md px-3 h-11 text-sm bg-background focus:ring-primary focus:border-primary outline-none"
          >
            <option value="todos">Todas as funções</option>
            <option value="admin">Administradores</option>
            <option value="medium">Médiuns</option>
            <option value="cambone">Cambones</option>
          </select>

          {/* Filtro de Status */}
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value as any)}
            className="w-full sm:w-[120px] border rounded-md px-3 h-11 text-sm bg-background focus:ring-primary focus:border-primary outline-none"
          >
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
            <option value="todos">Todos</option>
          </select>

          {/* Botão Novo Membro */}
          <Button onClick={handleNovo} className="h-11 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Novo membro</span>
            <span className="sm:hidden">Novo</span>
          </Button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground pl-1">
        {filtrados.length} {filtrados.length === 1 ? "membro" : "membros"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3 bg-primary/5 border-primary/20">
          <Users className="h-12 w-12 mx-auto text-primary/40" />
          <p className="text-muted-foreground">
            {membros.length === 0
              ? "Nenhum membro cadastrado ainda."
              : "Nenhum membro encontrado com esses filtros."}
          </p>
          {membros.length === 0 && (
            <Button onClick={handleNovo} variant="outline" className="h-11 text-primary border-primary/30 hover:bg-primary/10">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeiro membro
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* 📱 MOBILE — Cards */}
          <div className="md:hidden space-y-3">
            {filtrados.map((m) => (
              <div key={m.id} className="border rounded-lg bg-card p-4 space-y-3 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <h3
                    className={`font-semibold text-base ${
                      !m.ativo ? "text-muted-foreground" : ""
                    }`}
                  >
                    {m.nome}
                  </h3>
                  {m.ativo ? (
                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-xs shrink-0 border-none">
                      Ativo
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground text-xs shrink-0">
                      Inativo
                    </Badge>
                  )}
                </div>

                <FuncoesBadges m={m} />

                <div className="space-y-1.5 text-sm">
                  {m.email && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground shrink-0 w-20">
                        E-mail:
                      </span>
                      <span className="break-all">{m.email}</span>
                    </div>
                  )}
                  {m.telefone && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground shrink-0 w-20">
                        Telefone:
                      </span>
                      <span>{m.telefone}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2 border-t mt-2">
                  <Button
                    variant="outline"
                    onClick={() => handleEditar(m)}
                    className="flex-1 h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleToggleAtivo(m)}
                    className="h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                    title={m.ativo ? "Desativar" : "Reativar"}
                  >
                    <Power className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDeletar(m)}
                    className="h-10 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    title="Deletar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* 💻 DESKTOP — Tabela */}
          <div className="hidden md:block border rounded-lg overflow-x-auto shadow-sm bg-card">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-primary/5">
                  <th className="text-left p-4 font-medium text-primary">Nome</th>
                  <th className="text-left p-4 font-medium text-primary">E-mail</th>
                  <th className="text-left p-4 font-medium text-primary">Telefone</th>
                  <th className="text-left p-4 font-medium text-primary">Sexo</th>
                  <th className="text-left p-4 font-medium text-primary">Funções</th>
                  <th className="text-left p-4 font-medium text-primary">Status</th>
                  <th className="text-right p-4 font-medium w-20 text-primary">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((m) => (
                  <tr key={m.id} className="border-b last:border-0 hover:bg-primary/5 transition-colors">
                    <td className="p-4 font-medium">
                      <span className={!m.ativo ? "text-muted-foreground" : ""}>
                        {m.nome}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {m.email ?? "—"}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {m.telefone ?? "—"}
                    </td>
                    <td className="p-4">{m.sexo ?? "—"}</td>
                    <td className="p-4">
                      <FuncoesBadges m={m} />
                    </td>
                    <td className="p-4">
                      {m.ativo ? (
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-none">Ativo</Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">Inativo</Badge>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditar(m)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleAtivo(m)}
                          >
                            <Power className="h-4 w-4 mr-2" />
                            {m.ativo ? "Desativar" : "Reativar"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeletar(m)}
                            className="text-red-600 focus:bg-red-50 focus:text-red-700"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Deletar permanentemente
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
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