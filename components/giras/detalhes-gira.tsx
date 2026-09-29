"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Pencil,
  ArrowLeft,
  MoreVertical,
  Trash2,
  XCircle,
  Printer,
  ListOrdered,
  Star,
} from "lucide-react"
import { FormGira } from "./form-gira"
import { EscalaGira } from "./escala-gira"
import { ReservasGira } from "./reservas-gira"
import { AtendimentosGira } from "./atendimentos-gira"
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

type Gira = {
  id: string
  titulo: string
  data: string
  hora_inicio: string
  hora_fim: string | null
  local: string | null
  tipo: string | null
  status: string
  capacidade_atendimentos: number | null
  imagem_divulgacao_url: string | null
  observacoes: string | null
  orixa_id: string | null
  linhas_dedicadas: string[] | null
  orixas: { id: string; nome: string; imagem_url: string | null } | null
}

type Orixa = {
  id: string
  nome: string
}

const CORES_STATUS: Record<string, string> = {
  planejada: "bg-gray-100 text-gray-800 border-gray-300",
  aberta: "bg-green-100 text-green-800 border-green-300",
  lotada: "bg-amber-100 text-amber-800 border-amber-300",
  realizada: "bg-blue-100 text-blue-800 border-blue-300",
  cancelada: "bg-red-100 text-red-800 border-red-300",
}

export function DetalhesGira({
  gira: giraInicial,
  escaladosIniciais,
  todosMembros,
  orixas,
  reservasIniciais,
  todosConsulentes,
  atendimentosIniciais,
  todasEntidades,
  membroEntidades,
}: {
  gira: Gira
  escaladosIniciais: MembroEscalado[]
  todosMembros: Membro[]
  orixas: Orixa[]
  reservasIniciais: Reserva[]
  todosConsulentes: Consulente[]
  atendimentosIniciais: Atendimento[]
  todasEntidades: Entidade[]
  membroEntidades: MembroEntidade[]
}) {
  const [gira, setGira] = useState(giraInicial)
  const [aba, setAba] = useState<
    "dados" | "escala" | "reservas" | "atendimentos"
  >("dados")
  const [modalEditarAberto, setModalEditarAberto] = useState(false)
  const [processando, setProcessando] = useState(false)

  const router = useRouter()

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-")
    const meses = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
    ]
    return `${dia} de ${meses[parseInt(mes) - 1]} de ${ano}`
  }

  function handleGiraSalva(nova: Gira) {
    setGira(nova)
    setModalEditarAberto(false)
    router.refresh()
  }

  async function handleCancelar() {
    if (
      !confirm(
        `Cancelar a gira "${gira.titulo}"?\n\nEla não aparecerá mais na lista pública e ninguém poderá reservar.\n\nVocê pode reverter mudando o status de volta.`
      )
    )
      return

    setProcessando(true)
    const supabase = createClient()
    const { error } = await supabase
      .from("giras")
      .update({ status: "cancelada" })
      .eq("id", gira.id)

    setProcessando(false)

    if (error) {
      alert("Erro: " + error.message)
      return
    }

    setGira({ ...gira, status: "cancelada" })
    router.refresh()
  }

  async function handleDeletar() {
    const temAtendimentos = atendimentosIniciais.length > 0
    const temReservas = reservasIniciais.length > 0

    if (temAtendimentos || temReservas) {
      alert(
        `Não é possível deletar esta gira.\n\nEla tem:\n${temAtendimentos ? `- ${atendimentosIniciais.length} atendimento(s)\n` : ""}${temReservas ? `- ${reservasIniciais.length} reserva(s)\n` : ""}\nUse CANCELAR em vez de deletar.`
      )
      return
    }

    if (
      !confirm(
        `DELETAR permanentemente a gira "${gira.titulo}"?\n\nEssa ação NÃO pode ser desfeita.\n\nA imagem de divulgação também será removida.`
      )
    )
      return

    setProcessando(true)
    const supabase = createClient()
    const { error } = await supabase.from("giras").delete().eq("id", gira.id)

    setProcessando(false)

    if (error) {
      alert("Erro: " + error.message)
      return
    }

    router.push("/giras")
    router.refresh()
  }

  const totalAtendimentos = atendimentosIniciais.length

  return (
    <div className="space-y-6">
      <Link
        href="/giras"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para giras
      </Link>

      <div className="flex flex-col sm:flex-row gap-4 items-start">
        {gira.imagem_divulgacao_url ? (
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-lg overflow-hidden bg-muted shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={gira.imagem_divulgacao_url}
              alt={gira.titulo}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <CalendarDays className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground/30" />
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-3 w-full">
          {/* Título + botões: empilhados no mobile, lado a lado no desktop */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <h1 className="text-xl sm:text-2xl font-bold break-words">
              {gira.titulo}
            </h1>

            {/* 🆕 Botões responsivos */}
            <div className="flex items-center gap-2 flex-wrap">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    title="Escolher formato da lista"
                    className="h-10"
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Imprimir
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuItem asChild>
                    <a
                      href={`/imprimir/gira/${gira.id}?modo=prioritarios`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <Star className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">
                          Prioritários primeiro
                        </span>
                        <span className="text-xs text-muted-foreground">
                          2 seções separadas
                        </span>
                      </div>
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a
                      href={`/imprimir/gira/${gira.id}?modo=todos`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <ListOrdered className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">Tudo junto</span>
                        <span className="text-xs text-muted-foreground">
                          Uma lista só, por número
                        </span>
                      </div>
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setModalEditarAberto(true)}
                disabled={processando}
                className="h-10"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Editar
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={processando}
                    className="h-10 w-10 shrink-0"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {gira.status !== "cancelada" && (
                    <DropdownMenuItem
                      onClick={handleCancelar}
                      className="text-amber-600"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancelar gira
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleDeletar}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Deletar permanentemente
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CalendarDays className="h-4 w-4 shrink-0" />
              {formatarData(gira.data)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4 shrink-0" />
              {gira.hora_inicio.substring(0, 5)}
              {gira.hora_fim && ` - ${gira.hora_fim.substring(0, 5)}`}
            </span>
            {gira.local && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4 shrink-0" />
                {gira.local}
              </span>
            )}
            {gira.capacidade_atendimentos && (
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4 shrink-0" />
                {gira.capacidade_atendimentos} vagas
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge
              variant="outline"
              className={cn("border", CORES_STATUS[gira.status])}
            >
              {gira.status}
            </Badge>
            {gira.tipo && <Badge variant="secondary">{gira.tipo}</Badge>}
            {gira.orixas && (
              <Badge variant="default">Homenagem: {gira.orixas.nome}</Badge>
            )}
            {gira.linhas_dedicadas &&
              gira.linhas_dedicadas.map((l) => (
                <Badge key={l} variant="outline">
                  {l}
                </Badge>
              ))}
            {totalAtendimentos > 0 && (
              <Badge className="bg-blue-600 text-white">
                {totalAtendimentos} atendimento
                {totalAtendimentos !== 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* 🆕 Abas com scroll horizontal + indicador visual */}
      <div className="border-b -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-4 overflow-x-auto scrollbar-thin">
          <TabButton ativo={aba === "dados"} onClick={() => setAba("dados")}>
            Dados
          </TabButton>
          <TabButton ativo={aba === "escala"} onClick={() => setAba("escala")}>
            Escala
          </TabButton>
          <TabButton
            ativo={aba === "reservas"}
            onClick={() => setAba("reservas")}
          >
            Reservas
          </TabButton>
          <TabButton
            ativo={aba === "atendimentos"}
            onClick={() => setAba("atendimentos")}
          >
            Atendimentos
            {totalAtendimentos > 0 && (
              <Badge variant="secondary" className="ml-2 text-xs">
                {totalAtendimentos}
              </Badge>
            )}
          </TabButton>
          {/* Espaço extra pra rolar até a última aba */}
          <div className="w-4 shrink-0" />
        </div>
      </div>

      {aba === "dados" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Campo label="Título" valor={gira.titulo} />
            <Campo label="Tipo" valor={gira.tipo} />
            <Campo label="Data" valor={formatarData(gira.data)} />
            <Campo
              label="Horário"
              valor={`${gira.hora_inicio.substring(0, 5)}${
                gira.hora_fim ? ` - ${gira.hora_fim.substring(0, 5)}` : ""
              }`}
            />
            <Campo label="Local" valor={gira.local} />
            <Campo
              label="Orixá homenageado"
              valor={gira.orixas?.nome ?? null}
            />
            <Campo
              label="Linhas dedicadas"
              valor={
                gira.linhas_dedicadas && gira.linhas_dedicadas.length > 0
                  ? gira.linhas_dedicadas.join(", ")
                  : null
              }
            />
            <Campo
              label="Capacidade"
              valor={
                gira.capacidade_atendimentos
                  ? `${gira.capacidade_atendimentos} atendimentos`
                  : null
              }
            />
            <Campo label="Status" valor={gira.status} />
          </div>

          {gira.observacoes && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                Observações
              </p>
              <p className="text-sm whitespace-pre-wrap">{gira.observacoes}</p>
            </div>
          )}
        </div>
      )}

      {aba === "escala" && (
        <EscalaGira
          giraId={gira.id}
          escaladosIniciais={escaladosIniciais}
          todosMembros={todosMembros}
          linhasDedicadas={gira.linhas_dedicadas ?? []}
          todasEntidades={todasEntidades}
          membroEntidades={membroEntidades}
        />
      )}

      {aba === "reservas" && (
        <ReservasGira
          giraId={gira.id}
          reservasIniciais={reservasIniciais}
          todosConsulentes={todosConsulentes}
          capacidadeMaxima={gira.capacidade_atendimentos}
        />
      )}

      {aba === "atendimentos" && (
        <AtendimentosGira
          giraId={gira.id}
          atendimentosIniciais={atendimentosIniciais}
          reservas={reservasIniciais}
          escalados={escaladosIniciais}
          todasEntidades={todasEntidades}
          membroEntidades={membroEntidades}
          todosMembros={todosMembros}
          linhasDedicadas={gira.linhas_dedicadas ?? []}
        />
      )}

      <FormGira
        aberto={modalEditarAberto}
        onFechar={() => setModalEditarAberto(false)}
        onSalvo={(g) => handleGiraSalva(g)}
        giraParaEditar={gira}
        orixas={orixas}
      />
    </div>
  )
}

function TabButton({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "pb-2 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center shrink-0",
        ativo
          ? "border-primary text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground"
      )}
    >
      {children}
    </button>
  )
}

function Campo({
  label,
  valor,
}: {
  label: string
  valor: string | null | undefined
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className="text-sm">{valor || "—"}</p>
    </div>
  )
}