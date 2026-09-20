"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { um } from "@/lib/supabase/normalizar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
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
  UserPlus,
  Check,
  X,
  Trash2,
  CheckCircle2,
  UserX,
  RotateCcw,
  Search,
  Star,
} from "lucide-react"
import { cn } from "@/lib/utils"

type Reserva = {
  id: string
  numero: number | null
  horario: string | null
  status: string
  observacoes: string | null
  consulentes: {
    id: string
    nome: string
    sexo: string | null
    telefone: string | null
    email: string | null
    prioridade: boolean
    motivo_prioridade: string | null
    consentimento_nivel: string | null
  } | null
}

type Consulente = {
  id: string
  nome: string
  sexo: string | null
  telefone: string | null
  email: string | null
  prioridade: boolean
  motivo_prioridade: string | null
  consentimento_nivel: string | null
}

const CORES_STATUS: Record<string, string> = {
  pendente: "bg-amber-100 text-amber-800 border-amber-300",
  confirmada: "bg-green-100 text-green-800 border-green-300",
  cancelada: "bg-red-100 text-red-800 border-red-300",
  atendeu: "bg-blue-100 text-blue-800 border-blue-300",
  faltou: "bg-gray-100 text-gray-800 border-gray-300",
}

const LABEL_STATUS: Record<string, string> = {
  pendente: "Pendente",
  confirmada: "Confirmada",
  cancelada: "Cancelada",
  atendeu: "Atendeu",
  faltou: "Faltou",
}

export function ReservasGira({
  giraId,
  reservasIniciais,
  todosConsulentes,
  capacidadeMaxima,
}: {
  giraId: string
  reservasIniciais: Reserva[]
  todosConsulentes: Consulente[]
  capacidadeMaxima: number | null
}) {
  const [reservas, setReservas] = useState(reservasIniciais)
  const [modalAberto, setModalAberto] = useState(false)
  const [processando, setProcessando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [busca, setBusca] = useState("")

  const idsReservados = new Set(
    reservas
      .filter((r) => r.status !== "cancelada")
      .map((r) => r.consulentes?.id)
  )

  const consulentesDisponiveis = todosConsulentes.filter(
    (c) => !idsReservados.has(c.id)
  )

  const totalAtivas = reservas.filter(
    (r) => r.status !== "cancelada"
  ).length

  const filtradas = reservas
    .filter((r) => {
      if (!busca) return true
      const b = busca.toLowerCase()
      return (
        (r.consulentes?.nome.toLowerCase().includes(b) ?? false) ||
        (r.numero?.toString().includes(busca) ?? false)
      )
    })
    .sort((a, b) => {
      const aPrior = a.consulentes?.prioridade ? 1 : 0
      const bPrior = b.consulentes?.prioridade ? 1 : 0
      if (aPrior !== bPrior) return bPrior - aPrior
      return (a.numero ?? 0) - (b.numero ?? 0)
    })

  async function recarregar() {
    const supabase = createClient()
    const { data } = await supabase
      .from("reservas")
      .select(`
        id, numero, horario, status, observacoes,
        consulentes:consulente_id (id, nome, sexo, telefone, email, prioridade, motivo_prioridade, consentimento_nivel)
      `)
      .eq("gira_id", giraId)
      .order("numero", { ascending: true })

    // Normaliza: Supabase retorna relação como array, tipo espera objeto
    const normalizadas = (data ?? []).map((r) => ({
      ...r,
      consulentes: um(r.consulentes),
    }))

    setReservas(normalizadas)
  }

  async function handleAdicionar(
    consulenteId: string,
    horario: string,
    status: string
  ) {
    setProcessando(true)
    setErro(null)
    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setErro("Usuário não autenticado")
      setProcessando(false)
      return
    }

    const { data: meuMembro } = await supabase
      .from("membros")
      .select("terreiro_id")
      .eq("user_id", user.id)
      .single()

    if (!meuMembro) {
      setErro("Terreiro não encontrado")
      setProcessando(false)
      return
    }

    const { error } = await supabase.from("reservas").insert({
      gira_id: giraId,
      consulente_id: consulenteId,
      horario: horario || null,
      status,
      terreiro_id: meuMembro.terreiro_id,
    })

    setProcessando(false)

    if (error) {
      setErro(error.message)
      return
    }

    setModalAberto(false)
    await recarregar()
  }

  async function handleMudarStatus(id: string, novoStatus: string) {
    const supabase = createClient()
    const { error } = await supabase
      .from("reservas")
      .update({ status: novoStatus })
      .eq("id", id)

    if (!error) {
      await recarregar()
    }
  }

  async function handleRemover(id: string) {
    if (!confirm("Remover esta reserva permanentemente?")) return
    const supabase = createClient()
    const { error } = await supabase.from("reservas").delete().eq("id", id)

    if (!error) {
      await recarregar()
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
        <div className="text-sm text-muted-foreground">
          <strong>{totalAtivas}</strong>{" "}
          {capacidadeMaxima
            ? `de ${capacidadeMaxima} vagas preenchidas`
            : totalAtivas === 1
            ? "reserva ativa"
            : "reservas ativas"}
        </div>

        <Button onClick={() => setModalAberto(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          Nova reserva
        </Button>
      </div>

      {reservas.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou número..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>
      )}

      {erro && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
          {erro}
        </div>
      )}

      {filtradas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <UserPlus className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {reservas.length === 0
              ? "Nenhuma reserva ainda."
              : "Nenhuma reserva encontrada."}
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium w-16">Nº</th>
                <th className="text-left p-3 font-medium">Consulente</th>
                <th className="text-left p-3 font-medium">Telefone</th>
                <th className="text-left p-3 font-medium">Horário</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-right p-3 font-medium w-20">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="p-3">
                    <span className="font-mono font-bold text-lg">
                      {r.numero?.toString().padStart(3, "0") ?? "—"}
                    </span>
                  </td>
                  <td className="p-3 font-medium">
                    <div className="flex items-center gap-2">
                      {r.consulentes?.nome ?? "—"}
                      {r.consulentes?.prioridade && (
                        <Badge className="bg-amber-500 text-white gap-1 text-xs">
                          <Star className="h-3 w-3 fill-white" />
                          Prioritário
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground text-sm">
                    {r.consulentes?.telefone ?? "—"}
                  </td>
                  <td className="p-3 text-muted-foreground text-sm">
                    {r.horario ? r.horario.substring(0, 5) : "—"}
                  </td>
                  <td className="p-3">
                    <Badge
                      variant="outline"
                      className={cn("border", CORES_STATUS[r.status])}
                    >
                      {LABEL_STATUS[r.status] ?? r.status}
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
                        {r.status === "pendente" && (
                          <DropdownMenuItem
                            onClick={() =>
                              handleMudarStatus(r.id, "confirmada")
                            }
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Confirmar
                          </DropdownMenuItem>
                        )}
                        {r.status === "confirmada" && (
                          <>
                            <DropdownMenuItem
                              onClick={() =>
                                handleMudarStatus(r.id, "atendeu")
                              }
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Marcar como atendeu
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleMudarStatus(r.id, "faltou")
                              }
                            >
                              <UserX className="h-4 w-4 mr-2" />
                              Marcar como faltou
                            </DropdownMenuItem>
                          </>
                        )}
                        {r.status !== "cancelada" &&
                          r.status !== "pendente" && (
                            <DropdownMenuItem
                              onClick={() =>
                                handleMudarStatus(r.id, "pendente")
                              }
                            >
                              <RotateCcw className="h-4 w-4 mr-2" />
                              Voltar para pendente
                            </DropdownMenuItem>
                          )}
                        {r.status !== "cancelada" && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                handleMudarStatus(r.id, "cancelada")
                              }
                              className="text-amber-600"
                            >
                              <X className="h-4 w-4 mr-2" />
                              Cancelar reserva
                            </DropdownMenuItem>
                          </>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleRemover(r.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remover permanentemente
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

      <DialogAdicionarReserva
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onAdicionar={handleAdicionar}
        consulentesDisponiveis={consulentesDisponiveis}
        processando={processando}
      />
    </div>
  )
}

function DialogAdicionarReserva({
  aberto,
  onFechar,
  onAdicionar,
  consulentesDisponiveis,
  processando,
}: {
  aberto: boolean
  onFechar: () => void
  onAdicionar: (consulenteId: string, horario: string, status: string) => void
  consulentesDisponiveis: Consulente[]
  processando: boolean
}) {
  const [consulenteId, setConsulenteId] = useState("")
  const [horario, setHorario] = useState("")
  const [status, setStatus] = useState("confirmada")
  const [buscaConsulente, setBuscaConsulente] = useState("")

  const consulentesFiltrados = consulentesDisponiveis.filter((c) =>
    c.nome.toLowerCase().includes(buscaConsulente.toLowerCase())
  )

  function handleConfirmar() {
    if (!consulenteId) return
    onAdicionar(consulenteId, horario, status)
  }

  function handleFechar() {
    setConsulenteId("")
    setHorario("")
    setStatus("confirmada")
    setBuscaConsulente("")
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nova reserva</DialogTitle>
          <DialogDescription>
            Agende um consulente para esta gira
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Consulente *</Label>
            <Input
              placeholder="Buscar consulente..."
              value={buscaConsulente}
              onChange={(e) => setBuscaConsulente(e.target.value)}
              className="mb-2"
            />
            <Select value={consulenteId} onValueChange={setConsulenteId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o consulente" />
              </SelectTrigger>
              <SelectContent>
                {consulentesFiltrados.length === 0 ? (
                  <div className="p-2 text-xs text-muted-foreground">
                    Nenhum consulente encontrado
                  </div>
                ) : (
                  consulentesFiltrados.slice(0, 50).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nome}
                      {c.telefone && ` — ${c.telefone}`}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="horario">Horário</Label>
            <Input
              id="horario"
              type="time"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Opcional. O número da reserva é gerado automaticamente.
            </p>
          </div>

          <div>
            <Label>Status inicial</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="confirmada">Confirmada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleFechar}>
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmar}
            disabled={!consulenteId || processando}
          >
            {processando && (
              <span className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            Criar reserva
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}