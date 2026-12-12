"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  MoreVertical,
  Pencil,
  Trash2,
  Plus,
  Search,
} from "lucide-react"
import { formatarData } from "@/lib/utils"
import { FormGira } from "./form-gira"
import { toast } from "sonner"

export type Gira = {
  id: string
  titulo: string
  data: string
  hora_inicio: string
  hora_fim: string | null
  local: string | null
  tipo: string | null
  tipo_gira_id: string | null
  status: string
  capacidade_atendimentos: number | null
  imagem_divulgacao_url: string | null
  observacoes: string | null
  orixa_id: string | null
  linhas_dedicadas: string[]
  orixas: { id: string; nome: string; imagem_url: string | null } | null
}

export type Orixa = {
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

export function ListaGiras({
  girasIniciais,
  orixas,
}: {
  girasIniciais: Gira[]
  orixas: Orixa[]
}) {
  const [giras, setGiras] = useState(girasIniciais)
  const [busca, setBusca] = useState("")
  const [filtroStatus, setFiltroStatus] = useState<string>("todos")
  const [modalAberto, setModalAberto] = useState(false)
  const [giraParaEditar, setGiraParaEditar] = useState<Gira | null>(null)

  const girasFiltradas = giras.filter((g) => {
    const matchBusca =
      g.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      (g.local && g.local.toLowerCase().includes(busca.toLowerCase())) ||
      (g.orixas && g.orixas.nome.toLowerCase().includes(busca.toLowerCase()))

    const matchStatus = filtroStatus === "todos" || g.status === filtroStatus

    return matchBusca && matchStatus
  })

  function handleNovo() {
    setGiraParaEditar(null)
    setModalAberto(true)
  }

  function handleEditar(gira: Gira) {
    setGiraParaEditar(gira)
    setModalAberto(true)
  }

  function handleSalvo(giraSalva: Gira, editando: boolean) {
    if (editando) {
      setGiras(giras.map((g) => (g.id === giraSalva.id ? giraSalva : g)))
      toast.success("Gira atualizada!")
    } else {
      setGiras([giraSalva, ...giras])
      toast.success("Gira criada!")
    }
    setModalAberto(false)
  }

  async function handleDeletar(gira: Gira) {
    if (!confirm(`Tem certeza que deseja excluir a gira "${gira.titulo}"?`)) return

    const res = await fetch(`/api/giras/${gira.id}`, { method: "DELETE" })
    if (res.ok) {
      setGiras(giras.filter((g) => g.id !== gira.id))
      toast.success("Gira excluída")
    } else {
      toast.error("Erro ao excluir gira")
    }
  }

  return (
    <div className="space-y-4">
      {/* BARRA DE FERRAMENTAS */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por título, local, orixá ou linha..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 h-11"
          />
        </div>

        <div className="flex gap-2">
          <Select value={filtroStatus} onValueChange={setFiltroStatus}>
            <SelectTrigger className="w-[180px] h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="planejada">Planejada</SelectItem>
              <SelectItem value="aberta">Aberta</SelectItem>
              <SelectItem value="lotada">Lotada</SelectItem>
              <SelectItem value="realizada">Realizada</SelectItem>
              <SelectItem value="cancelada">Cancelada</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleNovo} className="h-11">
            <Plus className="h-4 w-4 mr-2" />
            Nova gira
          </Button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        {girasFiltradas.length} gira{girasFiltradas.length !== 1 ? "s" : ""}
      </div>

      {/* LISTA DE GIRAS */}
      {girasFiltradas.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            Nenhuma gira encontrada com os filtros atuais.
          </p>
          <Button onClick={handleNovo} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Criar primeira gira
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {girasFiltradas.map((g) => (
            <div
              key={g.id}
              className="border rounded-lg hover:border-amber-400 transition-colors bg-white relative group"
            >
              {/* Link invisível sobre o card inteiro (exceto o menu de ações) */}
              <Link
                href={`/giras/${g.id}`}
                className="absolute inset-0 z-10"
                aria-label={`Ver detalhes de ${g.titulo}`}
              />

              <div className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* IMAGEM */}
                  {g.imagem_divulgacao_url && (
                    <div className="w-full sm:w-24 h-24 rounded-lg overflow-hidden bg-muted shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={g.imagem_divulgacao_url}
                        alt={g.titulo}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* CONTEÚDO */}
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-lg group-hover:underline">
                        {g.titulo}
                      </h3>
                      <Badge
                        variant="outline"
                        className={`border shrink-0 ${CORES_STATUS[g.status]}`}
                      >
                        {g.status}
                      </Badge>
                    </div>

                    {g.orixas && (
                      <p className="text-sm text-muted-foreground">
                        Homenagem: <strong>{g.orixas.nome}</strong>
                      </p>
                    )}

                    {/* DATA E HORA JUNTAS EM NEGRITO + LOCAL E VAGAS ABAIXO */}
                    <div className="flex flex-col gap-2 mt-1 mb-2">
                      <div className="flex items-center gap-2 text-base font-bold text-zinc-800">
                        <CalendarDays className="h-5 w-5 text-zinc-500" />
                        <span>
                          {formatarData(g.data)} às {g.hora_inicio.substring(0, 5)}
                          {g.hora_fim && ` - ${g.hora_fim.substring(0, 5)}`}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        {g.local && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {g.local}
                          </span>
                        )}
                        {g.capacidade_atendimentos && (
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {g.capacidade_atendimentos} vagas
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {g.tipo && <Badge variant="secondary">{g.tipo}</Badge>}
                      {g.linhas_dedicadas?.map((l) => (
                        <Badge key={l} variant="outline">
                          {l}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* AÇÕES (com z-index maior para ficar acima do link) */}
                  <div className="shrink-0 relative z-20">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditar(g)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeletar(g)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE CRIAR/EDITAR */}
      <FormGira
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onSalvo={handleSalvo}
        giraParaEditar={giraParaEditar}
        orixas={orixas}
      />
    </div>
  )
}