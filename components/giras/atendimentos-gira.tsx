"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Plus,
  Search,
  ScrollText,
  User,
  Sparkles,
  CheckCircle2,
  Pencil,
  Clock,
} from "lucide-react"
import { FormAtendimento } from "./form-atendimento"
import { cn } from "@/lib/utils"

type MembroEscalado = {
  id: string
  funcao: string
  status: string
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
  } | null
}

type Atendimento = {
  id: string
  data_hora: string
  texto_atual: string | null
  orientacoes_atual: string | null
  tags: string[] | null
  concluido: boolean
  concluido_em: string | null
  consulente: { id: string; nome: string } | null
  medium: { id: string; nome: string } | null
  entidade: { id: string; nome: string; linha: string | null } | null
  cambone: { id: string; nome: string } | null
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

export function AtendimentosGira({
  giraId,
  atendimentosIniciais,
  reservas,
  escalados,
  todasEntidades,
  membroEntidades,
  todosMembros,
}: {
  giraId: string
  atendimentosIniciais: Atendimento[]
  reservas: Reserva[]
  escalados: MembroEscalado[]
  todasEntidades: Entidade[]
  membroEntidades: MembroEntidade[]
  todosMembros: Membro[]
}) {
  const [atendimentos, setAtendimentos] =
    useState<Atendimento[]>(atendimentosIniciais)
  const [busca, setBusca] = useState("")
  const [modalAberto, setModalAberto] = useState(false)
  const [reservaSelecionada, setReservaSelecionada] =
    useState<Reserva | null>(null)

  const filtrados = useMemo(() => {
    if (!busca) return atendimentos
    const b = busca.toLowerCase()
    return atendimentos.filter(
      (a) =>
        (a.consulente?.nome.toLowerCase().includes(b) ?? false) ||
        (a.entidade?.nome.toLowerCase().includes(b) ?? false) ||
        (a.medium?.nome.toLowerCase().includes(b) ?? false)
    )
  }, [atendimentos, busca])

  const reservasElegiveis = useMemo(() => {
    // Reservas que ainda não têm atendimento registrado
    const idsComAtendimento = new Set(
      atendimentos.map((a) => a.consulente?.id).filter(Boolean)
    )
    return reservas.filter(
      (r) =>
        r.consulentes &&
        !idsComAtendimento.has(r.consulentes.id) &&
        (r.status === "confirmada" || r.status === "pendente")
    )
  }, [reservas, atendimentos])

  async function recarregar() {
    // Recarrega via router refresh (simples)
    window.location.reload()
  }

  function handleNovo() {
    setReservaSelecionada(null)
    setModalAberto(true)
  }

  function handleRegistrar(reserva: Reserva) {
    setReservaSelecionada(reserva)
    setModalAberto(true)
  }

  function handleSalvo() {
    setModalAberto(false)
    setReservaSelecionada(null)
    window.location.reload()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por consulente, entidade ou médium..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>

        <Button onClick={handleNovo} disabled={reservasElegiveis.length === 0}>
          <Plus className="h-4 w-4 mr-2" />
          Novo atendimento
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length}{" "}
        {filtrados.length === 1 ? "atendimento" : "atendimentos"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <ScrollText className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {atendimentos.length === 0
              ? "Nenhum atendimento registrado ainda nesta gira."
              : "Nenhum atendimento encontrado com essa busca."}
          </p>
          {atendimentos.length === 0 && reservasElegiveis.length > 0 && (
            <Button onClick={handleNovo} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Registrar primeiro atendimento
            </Button>
          )}
          {atendimentos.length === 0 && reservasElegiveis.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Cadastre reservas na aba <strong>Reservas</strong> primeiro.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtrados.map((a) => (
            <div
              key={a.id}
              className={cn(
                "border rounded-lg p-4 space-y-3",
                a.concluido && "bg-muted/30"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">
                      {a.consulente?.nome ?? "—"}
                    </h3>
                    {a.concluido && (
                      <Badge className="bg-green-600 text-white gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Concluído
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {a.medium && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        Médium: {a.medium.nome}
                      </span>
                    )}
                    {a.entidade && (
                      <span className="flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Entidade: {a.entidade.nome}
                        {a.entidade.linha && ` (${a.entidade.linha})`}
                      </span>
                    )}
                    {a.cambone && (
                      <span>Cambone: {a.cambone.nome}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(a.data_hora).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {a.texto_atual && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                    Atendimento
                  </p>
                  <p className="text-sm whitespace-pre-wrap line-clamp-3">
                    {a.texto_atual}
                  </p>
                </div>
              )}

              {a.orientacoes_atual && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                    Recomendações
                  </p>
                  <p className="text-sm whitespace-pre-wrap line-clamp-3">
                    {a.orientacoes_atual}
                  </p>
                </div>
              )}

              {a.tags && a.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {a.tags.map((t, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {t}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <FormAtendimento
        aberto={modalAberto}
        onFechar={() => {
          setModalAberto(false)
          setReservaSelecionada(null)
        }}
        onSalvo={handleSalvo}
        giraId={giraId}
        reservaParaAtender={reservaSelecionada}
        reservasElegiveis={reservasElegiveis}
        escalados={escalados}
        todasEntidades={todasEntidades}
        membroEntidades={membroEntidades}
        todosMembros={todosMembros}
      />
    </div>
  )
}