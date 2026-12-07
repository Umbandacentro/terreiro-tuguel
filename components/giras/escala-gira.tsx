"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { um } from "@/lib/supabase/normalizar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  MoreVertical,
  Users,
  UserPlus,
  Check,
  X,
  Trash2,
  Loader2,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"

type MembroEscalado = {
  id: string
  funcao: string
  status: string
  cambone_de_membro_id: string | null
  membros: {
    id: string
    nome: string
    sexo: string | null
    email: string | null
    telefone: string | null
    pode_incorporar: boolean
    pode_cambonear: boolean
  } | null
}

type Membro = {
  id: string
  nome: string
  sexo: string | null
  pode_incorporar: boolean
  pode_cambonear: boolean
  is_admin: boolean
}

type Entidade = {
  id: string
  nome: string
  linha: string | null
}

type MembroEntidade = {
  membro_id: string
  entidade_id: string
}

const FUNCOES = [
  { valor: "medium", label: "Médium" },
  { valor: "cambone", label: "Cambone" },
  { valor: "oga", label: "Ogã" },
  { valor: "ekedi", label: "Ekedi" },
  { valor: "curimbeiro", label: "Curimbeiro" },
  { valor: "iyabasse", label: "Iyabassé" },
  { valor: "axogun", label: "Axogun" },
  { valor: "porteiro", label: "Porteiro / Recepção" },
  { valor: "apoio", label: "Apoio" },
]

const CORES_FUNCAO: Record<string, string> = {
  medium: "bg-blue-100 text-blue-800 border-blue-300",
  cambone: "bg-purple-100 text-purple-800 border-purple-300",
  oga: "bg-amber-100 text-amber-800 border-amber-300",
  ekedi: "bg-pink-100 text-pink-800 border-pink-300",
  curimbeiro: "bg-teal-100 text-teal-800 border-teal-300",
  iyabasse: "bg-orange-100 text-orange-800 border-orange-300",
  axogun: "bg-red-100 text-red-800 border-red-300",
  porteiro: "bg-indigo-100 text-indigo-800 border-indigo-300",
  apoio: "bg-gray-100 text-gray-800 border-gray-300",
}

const CORES_STATUS_ESCALA: Record<string, string> = {
  pendente: "bg-amber-100 text-amber-800 border-amber-300",
  confirmado: "bg-green-100 text-green-800 border-green-300",
  recusado: "bg-red-100 text-red-800 border-red-300",
}

export function EscalaGira({
  giraId,
  escaladosIniciais,
  todosMembros,
  linhasDedicadas,
  todasEntidades,
  membroEntidades,
}: {
  giraId: string
  escaladosIniciais: MembroEscalado[]
  todosMembros: Membro[]
  linhasDedicadas: string[]
  todasEntidades: Entidade[]
  membroEntidades: MembroEntidade[]
}) {
  const [escalados, setEscalados] = useState(escaladosIniciais)
  const [modalAberto, setModalAberto] = useState(false)
  const [processando, setProcessando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState<string | null>(null)

  // Ignora recusados para permitir que sejam re-adicionados pelo modal
  const idsEscalados = new Set(
    escalados
      .filter((e) => e.status !== "recusado")
      .map((e) => e.membros?.id)
  )

  const membrosDisponiveis = todosMembros.filter(
    (m) => !idsEscalados.has(m.id)
  )

  // 👇 NOVA LÓGICA: Descobre quem já está sendo acompanhado para não duplicar
  const mediunsJaVinculados = new Set(
    escalados
      .filter((e) => e.funcao === "cambone" && e.cambone_de_membro_id)
      .map((e) => e.cambone_de_membro_id)
  )

  const mediunsEscalados = escalados
    .filter((e) => e.funcao === "medium" && e.membros)
    .map((e) => e.membros!)

  const totalConfirmados = escalados.filter(
    (e) => e.status === "confirmado"
  ).length

  const temLinhasDedicadas = linhasDedicadas.length > 0

  async function recarregar() {
    const supabase = createClient()
    const { data } = await supabase
      .from("gira_membros")
      .select(`
        id, funcao, status, cambone_de_membro_id,
        membros:membro_id (id, nome, sexo, email, telefone, pode_incorporar, pode_cambonear)
      `)
      .eq("gira_id", giraId)
      .order("created_at", { ascending: true })

    const normalizados = (data ?? []).map((e) => ({
      ...e,
      membros: um(e.membros),
    }))

    setEscalados(normalizados)
  }

  async function handleAdicionarMembro(membroId: string, funcao: string) {
    setProcessando(true)
    setErro(null)
    const supabase = createClient()

    const { error } = await supabase.from("gira_membros").insert({
      gira_id: giraId,
      membro_id: membroId,
      funcao,
      status: "confirmado", 
    })

    setProcessando(false)

    if (error) {
      setErro(error.message)
      return
    }

    setModalAberto(false)
    await recarregar()
  }

  async function handleAdicionarTodosMediuns() {
    if (!confirm("Adicionar todos os médiuns ativos como confirmados?")) return

    setProcessando(true)
    setErro(null)
    setSucesso(null)

    const mediunsDisponiveis = membrosDisponiveis.filter(
      (m) => m.pode_incorporar
    )

    if (mediunsDisponiveis.length === 0) {
      setErro("Nenhum médium disponível para adicionar")
      setProcessando(false)
      return
    }

    const supabase = createClient()
    const { error } = await supabase.from("gira_membros").insert(
      mediunsDisponiveis.map((m) => ({
        gira_id: giraId,
        membro_id: m.id,
        funcao: "medium",
        status: "confirmado", 
      }))
    )

    setProcessando(false)

    if (error) {
      setErro(error.message)
      return
    }

    setSucesso(`${mediunsDisponiveis.length} médium(ns) adicionado(s).`)
    await recarregar()
  }

  async function handleConvidarPorLinhas() {
    setProcessando(true)
    setErro(null)
    setSucesso(null)

    const idsEntidadesDasLinhas = new Set(
      todasEntidades
        .filter((e) => e.linha && linhasDedicadas.includes(e.linha))
        .map((e) => e.id)
    )

    if (idsEntidadesDasLinhas.size === 0) {
      setErro(`Nenhuma entidade encontrada nas linhas: ${linhasDedicadas.join(", ")}`)
      setProcessando(false)
      return
    }

    const idsMembrosElegiveis = new Set<string>()
    membroEntidades.forEach((me) => {
      if (idsEntidadesDasLinhas.has(me.entidade_id)) {
        idsMembrosElegiveis.add(me.membro_id)
      }
    })

    const elegiveis = todosMembros.filter(
      (m) =>
        m.pode_incorporar &&
        idsMembrosElegiveis.has(m.id) &&
        !idsEscalados.has(m.id)
    )

    if (elegiveis.length === 0) {
      setSucesso("Nenhum médium novo para adicionar. Todos que incorporam essas linhas já estão na escala.")
      setProcessando(false)
      return
    }

    const supabase = createClient()
    const { error } = await supabase.from("gira_membros").insert(
      elegiveis.map((m) => ({
        gira_id: giraId,
        membro_id: m.id,
        funcao: "medium",
        status: "confirmado",
      }))
    )

    setProcessando(false)

    if (error) {
      setErro(error.message)
      return
    }

    setSucesso(`${elegiveis.length} médium(ns) convidado(s) das linhas ${linhasDedicadas.join(", ")}.`)
    await recarregar()
  }

  async function handleMudarStatus(
    id: string,
    novoStatus: "pendente" | "confirmado" | "recusado"
  ) {
    const supabase = createClient()
    const { error } = await supabase
      .from("gira_membros")
      .update({ status: novoStatus })
      .eq("id", id)

    if (!error) {
      await recarregar()
    }
  }

  async function handleMudarFuncao(id: string, novaFuncao: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from("gira_membros")
      .update({ funcao: novaFuncao, cambone_de_membro_id: null })
      .eq("id", id)

    if (!error) {
      await recarregar()
    }
  }

  async function handleVincularCambone(id: string, membroId: string | null) {
    // 1. Atualiza a tela IMEDIATAMENTE (Otimista) para não travar o select
    setEscalados((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, cambone_de_membro_id: membroId } : e
      )
    )

    const supabase = createClient()
    
    // 2. Envia para o banco
    const { error } = await supabase
      .from("gira_membros")
      .update({ cambone_de_membro_id: membroId })
      .eq("id", id)

    // 3. Se o banco der erro, avisa e desfaz a mudança na tela
    if (error) {
      alert("Erro ao salvar no banco: " + error.message)
      await recarregar() // Volta pro estado original do banco
    }
  }

  async function handleRemover(id: string) {
    if (!confirm("Marcar este membro como recusado/removido da escala?")) return
    const supabase = createClient()
    const { error } = await supabase
      .from("gira_membros")
      .update({ status: "recusado" })
      .eq("id", id)

    if (!error) {
      await recarregar()
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
        <div className="text-sm text-muted-foreground">
          <strong>{escalados.length}</strong>{" "}
          {escalados.length === 1 ? "escalado" : "escalados"} ·{" "}
          <span className="text-green-600">
            {totalConfirmados} confirmado{totalConfirmados !== 1 && "s"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {temLinhasDedicadas && (
            <Button
              variant="default"
              onClick={handleConvidarPorLinhas}
              disabled={processando}
              title={`Linhas: ${linhasDedicadas.join(", ")}`}
            >
              {processando ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Convidar médiuns das linhas dedicadas
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handleAdicionarTodosMediuns}
            disabled={processando || membrosDisponiveis.length === 0}
          >
            <Users className="h-4 w-4 mr-2" />
            Adicionar todos os médiuns
          </Button>
          <Button onClick={() => setModalAberto(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar membro
          </Button>
        </div>
      </div>

      {temLinhasDedicadas && (
        <div className="text-xs text-muted-foreground">
          Linhas dedicadas: <strong>{linhasDedicadas.join(", ")}</strong>
        </div>
      )}

      {erro && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
          {erro}
        </div>
      )}

      {sucesso && (
        <div className="rounded-lg bg-green-50 dark:bg-green-950 p-3 text-sm text-green-800 dark:text-green-200">
          ✓ {sucesso}
        </div>
      )}

      {escalados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <UserPlus className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Nenhum membro escalado ainda.
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Nome</th>
                <th className="text-left p-3 font-medium">Função</th>
                <th className="text-left p-3 font-medium">Acompanha</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-right p-3 font-medium w-20">Ações</th>
              </tr>
            </thead>
            <tbody>
              {escalados.map((e) => (
                <tr key={e.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">
                    {e.membros?.nome ?? "—"}
                  </td>
                  <td className="p-3">
                    <Badge
                      variant="outline"
                      className={cn("border", CORES_FUNCAO[e.funcao])}
                    >
                      {FUNCOES.find((f) => f.valor === e.funcao)?.label ??
                        e.funcao}
                    </Badge>
                  </td>
                  <td className="p-3">
                    {e.funcao === "cambone" ? (
                      <Select
                        value={e.cambone_de_membro_id || "__nenhum__"}
                        onValueChange={(v) =>
                          handleVincularCambone(e.id, v === "__nenhum__" ? null : v)
                        }
                      >
                        {/* 👇 O key força o componente a atualizar quando o valor muda (corrige bug de tabela) */}
                        <SelectTrigger className="h-8 text-xs w-44" key={e.cambone_de_membro_id}>
                          <SelectValue placeholder="Selecione o médium" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__nenhum__">
                            <span className="text-muted-foreground">Sem vínculo</span>
                          </SelectItem>
                          
                          {/* 👇 Filtra os médiuns: se já estiver vinculado a outro, não aparece */}
                          {mediunsEscalados
                            .filter((m) => !mediunsJaVinculados.has(m.id) || m.id === e.cambone_de_membro_id)
                            .map((m) => (
                              <SelectItem key={m.id} value={m.id}>
                                {m.nome}
                              </SelectItem>
                          ))}

                          {/* 👇 Feedback se todo mundo já tiver par */}
                          {mediunsEscalados.filter((m) => !mediunsJaVinculados.has(m.id) || m.id === e.cambone_de_membro_id).length === 0 && (
                            <div className="p-2 text-xs text-muted-foreground text-center">
                              Todos os médiuns já têm cambone
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "border",
                        CORES_STATUS_ESCALA[e.status]
                      )}
                    >
                      {e.status}
                    </Badge>
                  </td>
                  <td className="p-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {e.status !== "confirmado" && (
                          <DropdownMenuItem
                            onClick={() => handleMudarStatus(e.id, "confirmado")}
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Confirmar
                          </DropdownMenuItem>
                        )}
                        {e.status !== "recusado" && (
                          <DropdownMenuItem
                            onClick={() => handleMudarStatus(e.id, "recusado")}
                          >
                            <X className="h-4 w-4 mr-2" />
                            Marcar como recusado
                          </DropdownMenuItem>
                        )}
                        {e.status !== "pendente" && (
                          <DropdownMenuItem
                            onClick={() => handleMudarStatus(e.id, "pendente")}
                          >
                            <Loader2 className="h-4 w-4 mr-2" />
                            Voltar para pendente
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {FUNCOES.filter((f) => f.valor !== e.funcao).map(
                          (f) => (
                            <DropdownMenuItem
                              key={f.valor}
                              onClick={() => handleMudarFuncao(e.id, f.valor)}
                            >
                              Mudar para {f.label}
                            </DropdownMenuItem>
                          )
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleRemover(e.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remover da escala
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DialogAdicionarMembro
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onAdicionar={handleAdicionarMembro}
        membrosDisponiveis={membrosDisponiveis}
        processando={processando}
      />
    </div>
  )
}

function DialogAdicionarMembro({
  aberto,
  onFechar,
  onAdicionar,
  membrosDisponiveis,
  processando,
}: {
  aberto: boolean
  onFechar: () => void
  onAdicionar: (membroId: string, funcao: string) => void
  membrosDisponiveis: Membro[]
  processando: boolean
}) {
  const [membroId, setMembroId] = useState("")
  const [funcao, setFuncao] = useState("medium")

  function handleConfirmar() {
    if (!membroId) return
    onAdicionar(membroId, funcao)
  }

  return (
    <Dialog open={aberto} onOpenChange={onFechar}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Adicionar membro à escala</DialogTitle>
          <DialogDescription>
            Escolha o membro e a função na gira
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Membro</Label>
            <Select value={membroId} onValueChange={setMembroId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o membro" />
              </SelectTrigger>
              <SelectContent>
                {membrosDisponiveis.length === 0 ? (
                  <div className="p-2 text-xs text-muted-foreground">
                    Todos os membros já estão escalados
                  </div>
                ) : (
                  membrosDisponiveis.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.nome}
                      {m.pode_incorporar && " (médium)"}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Função</Label>
            <Select value={funcao} onValueChange={setFuncao}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FUNCOES.map((f) => (
                  <SelectItem key={f.valor} value={f.valor}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onFechar}>
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmar}
            disabled={!membroId || processando}
          >
            {processando && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            Adicionar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}