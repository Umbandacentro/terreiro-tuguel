"use client"

import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Search,
  ScrollText,
  User,
  Sparkles,
  CalendarDays,
  CheckCircle2,
  Clock,
} from "lucide-react"
import { cn } from "@/lib/utils"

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
  gira: { id: string; titulo: string; data: string } | null
}

type Gira = {
  id: string
  titulo: string
  data: string
}

export function ListaAtendimentos({
  atendimentosIniciais,
  giras,
}: {
  atendimentosIniciais: Atendimento[]
  giras: Gira[]
}) {
  const [busca, setBusca] = useState("")
  const [filtroGira, setFiltroGira] = useState<string>("todas")
  const [expandido, setExpandido] = useState<string | null>(null)

  const filtrados = useMemo(() => {
    return atendimentosIniciais.filter((a) => {
      if (filtroGira !== "todas" && a.gira?.id !== filtroGira) return false
      if (busca) {
        const b = busca.toLowerCase()
        return (
          (a.consulente?.nome.toLowerCase().includes(b) ?? false) ||
          (a.entidade?.nome.toLowerCase().includes(b) ?? false) ||
          (a.medium?.nome.toLowerCase().includes(b) ?? false) ||
          (a.cambone?.nome.toLowerCase().includes(b) ?? false) ||
          (a.texto_atual?.toLowerCase().includes(b) ?? false) ||
          (a.tags?.some((t) => t.toLowerCase().includes(b)) ?? false)
        )
      }
      return true
    })
  }, [atendimentosIniciais, busca, filtroGira])

  function formatarData(data: string) {
    const d = new Date(data)
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por consulente, entidade, texto ou tag..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={filtroGira} onValueChange={setFiltroGira}>
          <SelectTrigger className="w-full sm:w-[280px]">
            <SelectValue placeholder="Filtrar por gira" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as giras</SelectItem>
            {giras.map((g) => (
              <SelectItem key={g.id} value={g.id}>
                {g.titulo} —{" "}
                {new Date(g.data).toLocaleDateString("pt-BR")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length}{" "}
        {filtrados.length === 1 ? "atendimento" : "atendimentos"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <ScrollText className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {atendimentosIniciais.length === 0
              ? "Nenhum atendimento registrado ainda."
              : "Nenhum atendimento encontrado com esses filtros."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtrados.map((a) => {
            const aberto = expandido === a.id
            return (
              <Card
                key={a.id}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-accent/50",
                  a.concluido && "border-l-4 border-l-green-500"
                )}
                onClick={() => setExpandido(aberto ? null : a.id)}
              >
                <CardContent className="p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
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
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {a.medium && (
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {a.medium.nome}
                          </span>
                        )}
                        {a.entidade && (
                          <span className="flex items-center gap-1">
                            <Sparkles className="h-3 w-3" />
                            {a.entidade.nome}
                            {a.entidade.linha && ` (${a.entidade.linha})`}
                          </span>
                        )}
                        {a.gira && (
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" />
                            {a.gira.titulo}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatarData(a.data_hora)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Texto resumido */}
                  {a.texto_atual && (
                    <p
                      className={cn(
                        "text-sm whitespace-pre-wrap",
                        !aberto && "line-clamp-2 text-muted-foreground"
                      )}
                    >
                      {a.texto_atual}
                    </p>
                  )}

                  {/* Conteúdo expandido */}
                  {aberto && (
                    <>
                      {a.orientacoes_atual && (
                        <div className="border-t pt-3">
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                            Recomendações
                          </p>
                          <p className="text-sm whitespace-pre-wrap">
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

                      {a.cambone && (
                        <p className="text-xs text-muted-foreground border-t pt-3">
                          Registrado por: <strong>{a.cambone.nome}</strong>
                        </p>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}