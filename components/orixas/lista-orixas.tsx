"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Sparkles, Pencil } from "lucide-react"
import { FormOrixa } from "./form-orixa"
import { estiloCor } from "@/lib/cores"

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
}

const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
]

export function ListaOrixas({
  orixasIniciais,
}: {
  orixasIniciais: Orixa[]
}) {
  const [orixas, setOrixas] = useState(orixasIniciais)
  const [busca, setBusca] = useState("")
  const [modalAberto, setModalAberto] = useState(false)
  const [orixaEditando, setOrixaEditando] = useState<Orixa | null>(null)

  const filtrados = useMemo(() => {
    return orixas.filter((o) => {
      if (!o.ativo) return false
      if (busca) {
        return o.nome.toLowerCase().includes(busca.toLowerCase())
      }
      return true
    })
  }, [orixas, busca])

  function handleSalvo(novo: Orixa, editando: boolean) {
    if (editando) {
      setOrixas((prev) =>
        prev
          .map((o) => (o.id === novo.id ? novo : o))
          .sort((a, b) => a.nome.localeCompare(b.nome))
      )
    } else {
      setOrixas((prev) =>
        [...prev, novo].sort((a, b) => a.nome.localeCompare(b.nome))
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>

        <Button onClick={handleNovo}>
          <Plus className="h-4 w-4 mr-2" />
          Novo orixá
        </Button>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtrados.length}{" "}
        {filtrados.length === 1 ? "orixá ativo" : "orixás ativos"}
      </div>

      {filtrados.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <Sparkles className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {orixas.length === 0
              ? "Nenhum orixá cadastrado ainda."
              : "Nenhum orixá encontrado."}
          </p>
          {orixas.length === 0 && (
            <Button onClick={handleNovo} variant="outline">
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
              className="border rounded-lg overflow-hidden group relative bg-card"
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
                    <Sparkles className="h-16 w-16 text-muted-foreground/30" />
                  </div>
                )}
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleEditar(o)}
                  title="Editar"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-3 space-y-2">
                <div>
                  <h3 className="font-semibold">{o.nome}</h3>
                  {o.saudacao && (
                    <p className="text-xs text-muted-foreground italic">
                      {o.saudacao}
                    </p>
                  )}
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
                    {o.cores.map((c, i) => (
                      <span
                        key={i}
                        className="text-xs rounded-full border px-2 py-0.5"
                        style={estiloCor(c)}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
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