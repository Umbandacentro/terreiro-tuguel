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
  created_at: string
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

  function formatarNascimento(data: string | null) {
    if (!data) return "—"
    return new Date(data).toLocaleDateString("pt-BR")
  }

  function formatarCadastro(data: string | null) {
    if (!data) return "—"
    const d = new Date(data)
    return `${d.toLocaleDateString("pt-BR")} às ${d.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    })}`
  }

  return (
    <div className="space-y-4">
      {/* BARRA DE FILTROS UNIFICADA */}
      <div className="flex flex-col xl:flex-row gap-3 items-stretch xl:items-center bg-card p-2 rounded-lg border shadow-sm">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, e-mail ou telefone..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 h-11 text-base border-none bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={filtroTipo}
            onChange={(e) =>
              setFiltroTipo(e.target.value as typeof filtroTipo)
            }
            className="w-full sm:w-[140px] border rounded-md px-3 h-11 text-sm bg-background focus:ring-primary focus:border-primary outline-none"
          >
            <option value="todos">Todos</option>
            <option value="externos">Externos</option>
            <option value="membros">Membros</option>
          </select>

          <Button onClick={handleNovo} className="h-11 shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Novo consulente</span>
            <span className="sm:hidden">Novo</span>
          </Button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground pl-1">
        {filtrados.length}{" "}
        {filtrados.length === 1 ? "consulente" : "consulentes"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3 bg-primary/5 border-primary/20">
          <HeartHandshake className="h-12 w-12 mx-auto text-primary/40" />
          <p className="text-muted-foreground">
            {consulentes.length === 0
              ? "Nenhum consulente cadastrado ainda."
              : "Nenhum consulente encontrado com esses filtros."}
          </p>
          {consulentes.length === 0 && (
            <Button onClick={handleNovo} variant="outline" className="h-11 text-primary border-primary/30 hover:bg-primary/10">
              <Plus className="h-4 w-4 mr-2" />
              Cadastrar primeiro consulente
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* 📱 MOBILE — Cards */}
          <div className="md:hidden space-y-3">
            {filtrados.map((c) => (
              <div
                key={c.id}
                className="border rounded-lg bg-card p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-base">{c.nome}</h3>
                      {c.is_membro && (
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-xs border-none">
                          Membro
                        </Badge>
                      )}
                      {c.prioridade && (
                        <Badge className="bg-amber-500 text-white gap-1 text-xs border-none">
                          <Star className="h-3 w-3 fill-white" />
                          {c.motivo_prioridade
                            ? LABEL_MOTIVO[c.motivo_prioridade] ?? "Prioritário"
                            : "Prioritário"}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm">
                  {c.email && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground shrink-0 w-20">
                        E-mail:
                      </span>
                      <span className="break-all">{c.email}</span>
                    </div>
                  )}
                  {c.telefone && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground shrink-0 w-20">
                        Telefone:
                      </span>
                      <span>{c.telefone}</span>
                    </div>
                  )}
                  {c.data_nascimento && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground shrink-0 w-20">
                        Nascimento:
                      </span>
                      <span>{formatarNascimento(c.data_nascimento)}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-2">
                    <span className="text-muted-foreground shrink-0 w-20">
                      Cadastro:
                    </span>
                    <span>{formatarCadastro(c.created_at)}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-muted-foreground shrink-0 w-20">
                      LGPD:
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        CORES_LGPD[c.consentimento_nivel ?? "negado"] ?? ""
                      }
                    >
                      {LABEL_LGPD[c.consentimento_nivel ?? "negado"] ?? "—"}
                    </Badge>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t mt-2">
                  <Button
                    variant="outline"
                    onClick={() => handleEditar(c)}
                    className="flex-1 h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setConsulenteResetando(c)}
                    className="h-10 border-primary/30 hover:bg-primary/10 hover:text-primary"
                    title="Resetar senha"
                  >
                    <KeyRound className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* 💻 DESKTOP — Tabela com Ações Fixas e Colunas Responsivas */}
          <div className="hidden md:block border rounded-lg overflow-x-auto shadow-sm bg-card relative">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-primary/5">
                  <th className="text-left p-4 font-medium text-primary">Nome</th>
                  <th className="text-left p-4 font-medium text-primary">E-mail</th>
                  <th className="text-left p-4 font-medium text-primary">Telefone</th>
                  {/* Esconde Cadastro e Nascimento em telas menores que 1280px (xl) e 1024px (lg) */}
                  <th className="text-left p-4 font-medium text-primary hidden xl:table-cell">Cadastro</th>
                  <th className="text-left p-4 font-medium text-primary hidden lg:table-cell">Nascimento</th>
                  <th className="text-left p-4 font-medium text-primary">Prioridade</th>
                  <th className="text-left p-4 font-medium text-primary">LGPD</th>
                  
                  {/* 🆕 Coluna de Ações FIXA (Sticky) na direita */}
                  <th className="text-right p-4 font-medium w-24 text-primary sticky right-0 bg-primary/5 border-l border-primary/10">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-primary/5 transition-colors">
                    <td className="p-4 font-medium">
                      <div className="flex items-center gap-2">
                        {c.nome}
                        {c.is_membro && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 text-xs border-none">
                            Membro
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {c.email ?? "—"}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {c.telefone ?? "—"}
                    </td>
                    
                    <td className="p-4 text-muted-foreground text-xs hidden xl:table-cell">
                      {formatarCadastro(c.created_at)}
                    </td>
                    <td className="p-4 text-muted-foreground hidden lg:table-cell">
                      {formatarNascimento(c.data_nascimento)}
                    </td>
                    
                    <td className="p-4">
                      {c.prioridade ? (
                        <Badge className="bg-amber-500 text-white gap-1 border-none">
                          <Star className="h-3 w-3 fill-white" />
                          {c.motivo_prioridade
                            ? LABEL_MOTIVO[c.motivo_prioridade] ?? "Prioritário"
                            : "Prioritário"}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      <Badge
                        variant="outline"
                        className={
                          CORES_LGPD[c.consentimento_nivel ?? "negado"] ?? ""
                        }
                      >
                        {LABEL_LGPD[c.consentimento_nivel ?? "negado"] ?? "—"}
                      </Badge>
                    </td>

                    {/* 🆕 Célula de Ações FIXA com sombra para indicar rolagem */}
                    <td className="p-4 text-right sticky right-0 bg-card border-l border-primary/10 shadow-[-4px_0_6px_-4px_rgba(0,0,0,0.1)]">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setConsulenteResetando(c)}
                          className="hover:bg-primary/10 hover:text-primary"
                          title="Resetar senha"
                        >
                          <KeyRound className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditar(c)}
                          className="hover:bg-primary/10 hover:text-primary"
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
        </>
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