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
import { FormOrixa } from "./form-orixa"

export type Orixa = {
  id: string
  nome: string
  imagem_url: string | null
  cores: string[] | null
  contas: string[] | null
  dia_semana: string | null
  data_comemoracao_dia: number | null
  data_comemoracao_mes: number | null
  saudacao: string | null
  descricao: string | null
  ativo: boolean
  ordem: number | null
}

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
]

export function ListaOrixas({
  orixasIniciais,
}: {
  orixasIniciais: Orixa[]
}) {
  const [orixas, setOrixas] = useState(orixasIniciais)
  const [busca, setBusca] = useState("")
  const [filtroStatus, setFiltroStatus] = useState<"ativos" | "inativos" | "todos">(
    "ativos"
  )
  const [modalAberto, setModalAberto] = useState(false)
  const [orixaEditando, setOrixaEditando] = useState<Orixa | null>(null)

  const filtrados = useMemo(() => {
    return orixas.filter((o) => {
      if (filtroStatus === "ativos" && !o.ativo) return false
      if (filtroStatus === "inativos" && o.ativo) return false
      if (busca) {
        return o.nome.toLowerCase().includes(busca.toLowerCase())
      }
      return true
    })
  }, [orixas, busca, filtroStatus])

  function handleSalvo(novo: Orixa, editando: boolean) {
    if (editando) {
      setOrixas((prev) =>
        prev
          .map((o) => (o.id === novo.id ? novo : o))
          .sort((a, b) => {
            const ordemA = a.ordem ?? 999
            const ordemB = b.ordem ?? 999
            if (ordemA !== ordemB) return ordemA - ordemB
            return a.nome.localeCompare(b.nome)
          })
      )
    } else {
      setOrixas((prev) =>
        [...prev, novo].sort((a, b) => {
          const ordemA = a.ordem ?? 999
          const ordemB = b.ordem ?? 999
          if (ordemA !== ordemB) return ordemA - ordemB
          return a.nome.localeCompare(b.nome)
        })
      )
    }
    setModalAberto(false)
    setOrixaEditando(null)
  }

  function handleEditar(o: Orixa) {
    setOrixaEditando(o)
    setModalAberto(true)
  }

  function handleNovo() {
    setOrixaEditando(null)
    setModalAberto(true)
  }

  function handleFechar() {
    setModalAberto(false)
    setOrixaEditando(null)
  }

  function formatarData(dia: number | null, mes: number | null) {
    if (!dia || !mes) return null
    return `${dia} de ${MESES[mes - 1]}`
  }

  async function handleToggleAtivo(o: Orixa) {
    const supabase = createClient()
    const { error } = await supabase
      .from("orixas")
      .update({ ativo: !o.ativo })
      .eq("id", o.id)

    if (!error) {
      setOrixas((prev) =>
        prev.map((x) => (x.id === o.id ? { ...x, ativo: !x.ativo } : x))
      )
    }
  }

  async function handleDeletar(o: Orixa) {
    if (
      !confirm(
        `Tem certeza que quer DELETAR permanentemente "${o.nome}"?\n\nIsso vai remover:\n- Vínculo com giras\n- Imagem do storage\n\nNão pode ser desfeito.\n\nSe quiser só "afastar", use DESATIVAR.`
      )
    )
      return

    const supabase = createClient()
    const { error } = await supabase.from("orixas").delete().eq("id", o.id)

    if (error) {
      alert("Erro ao deletar: " + error.message)
      return
    }

    setOrixas((prev) => prev.filter((x) => x.id !== o.id))
  }

  return (
    <div className="space-y-4">
      {/* 🆕 BARRA DE FILTROS UNIFICADA */}
      <div className="flex flex-col xl:flex-row gap-3 items-stretch xl:items-center bg-card p-2 rounded-lg border shadow-sm">
        
        {/* Busca */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 h-11 text-base border-none bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>

        {/* Filtros e Botão */}
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={filtroStatus}
            onChange={(e) =>
              setFiltroStatus(e.target.value as typeof filtroStatus)
            }
            className="w-full sm:w-[120px] border rounded-md px-3 h-11 text-sm bg-background focus:ring-primary focus:border-primary outline-none"
          >
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
            <option value="todos">Todos</option>
          </select>

          <Button onClick={handleNovo} className="h-11 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Novo orixá</span>
            <span className="sm:hidden">Novo</span>
          </Button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground pl-1">
        {filtrados.length} {filtrados.length === 1 ? "orixá" : "orixás"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3 bg-primary/5 border-primary/20">
          <Sparkles className="h-12 w-12 mx-auto text-primary/40" />
          <p className="text-muted-foreground">
            {orixas.length === 0
              ? "Nenhum orixá cadastrado ainda."
              : "Nenhum orixá encontrado."}
          </p>
          {orixas.length === 0 && (
            <Button onClick={handleNovo} variant="outline" className="h-11 text-primary border-primary/30 hover:bg-primary/10">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeiro orixá
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtrados.map((o) => (
            <div
              key={o.id}
              className={`border rounded-lg overflow-hidden bg-card group relative flex flex-col shadow-sm hover:shadow-md transition-shadow ${
                !o.ativo ? "opacity-60" : ""
              }`}
            >
              <div className="aspect-square bg-muted relative">
                {o.imagem_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={o.imagem_url}
                    alt={o.nome}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Sparkles className="h-16 w-16 text-primary/20" />
                  </div>
                )}

                {/* Menu de ações */}
                <div className="absolute top-2 right-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-9 w-9 shadow-md bg-white/90 hover:bg-white text-foreground"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditar(o)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleAtivo(o)}>
                        <Power className="h-4 w-4 mr-2" />
                        {o.ativo ? "Desativar" : "Reativar"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleDeletar(o)}
                        className="text-red-600 focus:bg-red-50 focus:text-red-700"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Deletar permanentemente
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="p-3 space-y-2 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold truncate">{o.nome}</h3>
                    {o.saudacao && (
                      <p className="text-xs text-muted-foreground italic truncate">
                        {o.saudacao}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {!o.ativo && (
                      <Badge variant="outline" className="text-xs text-muted-foreground">
                        Inativo
                      </Badge>
                    )}
                    {o.ordem !== null && o.ordem !== 999 && (
                      <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-xs border-none">
                        #{o.ordem}
                      </Badge>
                    )}
                  </div>
                </div>

                {o.dia_semana && (
                  <p className="text-xs text-muted-foreground">
                    <strong>Dia:</strong> {o.dia_semana}
                  </p>
                )}

                {formatarData(
                  o.data_comemoracao_dia,
                  o.data_comemoracao_mes
                ) && (
                  <p className="text-xs text-muted-foreground">
                    <strong>Comemoração:</strong>{" "}
                    {formatarData(
                      o.data_comemoracao_dia,
                      o.data_comemoracao_mes
                    )}
                  </p>
                )}

                {o.cores && o.cores.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {o.cores.slice(0, 3).map((c, i) => (
                      <span
                        key={i}
                        className="text-xs rounded-full border px-2 py-0.5"
                        style={{
                          backgroundColor:
                            c === "branco" ? "#FFFFFF"
                            : c === "preto" ? "#000000"
                            : c === "vermelho" ? "#DC2626"
                            : c === "azul" ? "#2563EB"
                            : c === "verde" ? "#16A34A"
                            : c === "amarelo" ? "#FACC15"
                            : "#f3f4f6",
                          color:
                            c === "preto" || c === "vermelho" || c === "azul"
                              ? "#FFFFFF"
                              : "#111827",
                        }}
                      >
                        {c}
                      </span>
                    ))}
                    {o.cores.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{o.cores.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="border-t border-primary/10 p-3 flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleEditar(o)}
                  className="flex-1 h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                >
                  <Pencil className="h-4 w-4 mr-2" />
                  Editar
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleToggleAtivo(o)}
                  className="h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                  title={o.ativo ? "Desativar" : "Reativar"}
                >
                  <Power className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleDeletar(o)}
                  className="h-10 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                  title="Deletar"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <FormOrixa
        aberto={modalAberto}
        onFechar={handleFechar}
        onSalvo={handleSalvo}
        orixaParaEditar={orixaEditando}
      />
    </div>
  )
}