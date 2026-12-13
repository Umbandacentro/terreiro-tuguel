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
  Sparkles,
  MoreVertical,
  Pencil,
  Trash2,
  Power,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { FormEntidade } from "./form-entidade"

export type Entidade = {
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
  const [entidadeEditando, setEntidadeEditando] = useState<Entidade | null>(
    null
  )

  const linhasUnicas = useMemo(() => {
    const set = new Set<string>()
    entidades.forEach((e) => {
      if (e.linha) set.add(e.linha)
    })
    return Array.from(set).sort()
  }, [entidades])

  const filtradas = useMemo(() => {
    return entidades.filter((e) => {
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

  function handleSalvo(nova: Entidade, editando: boolean) {
    if (editando) {
      setEntidades((prev) =>
        prev
          .map((e) => (e.id === nova.id ? nova : e))
          .sort((a, b) => a.nome.localeCompare(b.nome))
      )
    } else {
      setEntidades((prev) =>
        [...prev, nova].sort((a, b) => a.nome.localeCompare(b.nome))
      )
    }
    setModalAberto(false)
    setEntidadeEditando(null)
  }

  function handleEditar(e: Entidade) {
    setEntidadeEditando(e)
    setModalAberto(true)
  }

  function handleNovo() {
    setEntidadeEditando(null)
    setModalAberto(true)
  }

  function handleFechar() {
    setModalAberto(false)
    setEntidadeEditando(null)
  }

  async function handleToggleAtivo(e: Entidade) {
    const supabase = createClient()
    const { error } = await supabase
      .from("entidades")
      .update({ ativo: !e.ativo })
      .eq("id", e.id)

    if (!error) {
      setEntidades((prev) =>
        prev.map((x) => (x.id === e.id ? { ...x, ativo: !x.ativo } : x))
      )
    }
  }

  async function handleDeletar(e: Entidade) {
    if (
      !confirm(
        `Tem certeza que quer DELETAR permanentemente "${e.nome}"?\n\nIsso vai remover:\n- Vínculos com membros\n- Vínculos com atendimentos\n\nNão pode ser desfeito.`
      )
    )
      return

    const supabase = createClient()
    const { error } = await supabase.from("entidades").delete().eq("id", e.id)

    if (error) {
      alert("Erro ao deletar: " + error.message)
      return
    }

    setEntidades((prev) => prev.filter((x) => x.id !== e.id))
  }

  return (
    <div className="space-y-4">
      {/* 🆕 BARRA DE FILTROS UNIFICADA */}
      <div className="flex flex-col xl:flex-row gap-3 items-stretch xl:items-center bg-card p-2 rounded-lg border shadow-sm">
        
        {/* Busca */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou linha..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 h-11 text-base border-none bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>

        {/* Filtros e Botão */}
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={filtroLinha}
            onChange={(e) => setFiltroLinha(e.target.value)}
            className="w-full sm:w-[180px] border rounded-md px-3 h-11 text-sm bg-background focus:ring-primary focus:border-primary outline-none"
          >
            <option value="todas">Todas as linhas</option>
            {linhasUnicas.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <Button onClick={handleNovo} className="h-11 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Nova entidade</span>
            <span className="sm:hidden">Nova</span>
          </Button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground pl-1">
        {filtradas.length} {filtradas.length === 1 ? "entidade" : "entidades"}
      </div>

      {filtradas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3 bg-primary/5 border-primary/20">
          <Sparkles className="h-12 w-12 mx-auto text-primary/40" />
          <p className="text-muted-foreground">
            {entidades.length === 0
              ? "Nenhuma entidade cadastrada ainda."
              : "Nenhuma entidade encontrada com esses filtros."}
          </p>
          {entidades.length === 0 && (
            <Button onClick={handleNovo} variant="outline" className="h-11 text-primary border-primary/30 hover:bg-primary/10">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeira entidade
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* 📱 MOBILE — Cards */}
          <div className="md:hidden space-y-3">
            {filtradas.map((e) => (
              <div key={e.id} className="border rounded-lg bg-card p-4 space-y-3 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3
                      className={`font-semibold text-base break-words ${
                        !e.ativo ? "text-muted-foreground" : ""
                      }`}
                    >
                      {e.nome}
                    </h3>
                    {e.linha && (
                      <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-xs border-none">
                        {e.linha}
                      </Badge>
                    )}
                  </div>
                  {e.ativo ? (
                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-xs shrink-0 border-none">
                      Ativa
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground text-xs shrink-0">
                      Inativa
                    </Badge>
                  )}
                </div>

                {e.observacoes && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {e.observacoes}
                  </p>
                )}

                <div className="flex gap-2 pt-2 border-t mt-2">
                  <Button
                    variant="outline"
                    onClick={() => handleEditar(e)}
                    className="flex-1 h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleToggleAtivo(e)}
                    className="h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                    title={e.ativo ? "Desativar" : "Reativar"}
                  >
                    <Power className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDeletar(e)}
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
                  <th className="text-left p-4 font-medium text-primary">Linha</th>
                  <th className="text-left p-4 font-medium text-primary">Status</th>
                  <th className="text-right p-4 font-medium w-20 text-primary">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map((e) => (
                  <tr key={e.id} className="border-b last:border-0 hover:bg-primary/5 transition-colors">
                    <td className="p-4 font-medium">
                      <span
                        className={!e.ativo ? "text-muted-foreground" : ""}
                      >
                        {e.nome}
                      </span>
                    </td>
                    <td className="p-4">
                      {e.linha ? (
                        <Badge variant="outline" className="text-primary border-primary/30">
                          {e.linha}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      {e.ativo ? (
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-none">Ativa</Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">Inativa</Badge>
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
                          <DropdownMenuItem onClick={() => handleEditar(e)}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleToggleAtivo(e)}
                          >
                            <Power className="h-4 w-4 mr-2" />
                            {e.ativo ? "Desativar" : "Reativar"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeletar(e)}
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

      <FormEntidade
        aberto={modalAberto}
        onFechar={handleFechar}
        onSalvo={handleSalvo}
        entidadeParaEditar={entidadeEditando}
      />
    </div>
  )
}