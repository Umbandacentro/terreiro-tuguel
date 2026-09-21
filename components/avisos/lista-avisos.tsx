"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Pencil,
  Trash2,
  Megaphone,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"
import { FormAviso } from "./form-aviso"
import { deletarAviso, alternarAtivoAviso } from "@/lib/actions/avisos"
import { cn } from "@/lib/utils"

export type Aviso = {
  id: string
  titulo: string
  mensagem: string | null
  imagem_url: string | null
  imagem_storage_path: string | null
  ativo: boolean
  data_inicio: string
  data_fim: string | null
  criado_em: string
}

export function ListaAvisos({ avisosIniciais }: { avisosIniciais: Aviso[] }) {
  const [avisos, setAvisos] = useState(avisosIniciais)
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState<Aviso | null>(null)
  const [processando, setProcessando] = useState<string | null>(null)

  function handleNovo() {
    setEditando(null)
    setModalAberto(true)
  }

  function handleEditar(a: Aviso) {
    setEditando(a)
    setModalAberto(true)
  }

  async function handleAlternarAtivo(a: Aviso) {
    setProcessando(a.id)
    const res = await alternarAtivoAviso(a.id, !a.ativo)
    setProcessando(null)

    if (res.ok) {
      setAvisos((prev) =>
        prev.map((x) => (x.id === a.id ? { ...x, ativo: !a.ativo } : x))
      )
      toast.success(a.ativo ? "Aviso desativado" : "Aviso ativado")
    } else {
      toast.error(res.erro ?? "Erro ao atualizar")
    }
  }

  async function handleDeletar(a: Aviso) {
    if (!confirm(`Deletar o aviso "${a.titulo}"?`)) return
    setProcessando(a.id)
    const res = await deletarAviso(a.id)
    setProcessando(null)

    if (res.ok) {
      setAvisos((prev) => prev.filter((x) => x.id !== a.id))
      toast.success("Aviso deletado")
    } else {
      toast.error(res.erro ?? "Erro ao deletar")
    }
  }

  function handleSalvo(novo: Aviso, ehEdicao: boolean) {
    if (ehEdicao) {
      setAvisos((prev) => prev.map((x) => (x.id === novo.id ? novo : x)))
    } else {
      setAvisos((prev) => [novo, ...prev])
    }
    setModalAberto(false)
    setEditando(null)
  }

  function formatarData(data: string) {
    return new Date(data).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  function estaVigente(a: Aviso) {
    const agora = new Date()
    if (!a.ativo) return false
    if (new Date(a.data_inicio) > agora) return false
    if (a.data_fim && new Date(a.data_fim) < agora) return false
    return true
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={handleNovo}>
          <Plus className="h-4 w-4 mr-2" />
          Novo aviso
        </Button>
      </div>

      {avisos.length === 0 ? (
        <div className="border rounded-lg p-12 text-center space-y-3">
          <Megaphone className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">Nenhum aviso cadastrado.</p>
          <p className="text-xs text-muted-foreground">
            Crie um pra comunicar festas, mudanças ou novidades
          </p>
          <Button onClick={handleNovo} variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            Criar primeiro aviso
          </Button>
        </div>
      ) : (
        <div className="border rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Imagem</th>
                <th className="text-left p-3 font-medium">Título</th>
                <th className="text-left p-3 font-medium">Período</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-right p-3 font-medium w-40">Ações</th>
              </tr>
            </thead>
            <tbody>
              {avisos.map((a) => {
                const vigente = estaVigente(a)
                return (
                  <tr key={a.id} className="border-b last:border-0">
                    <td className="p-3">
                      {a.imagem_url ? (
                        <div className="w-16 h-16 rounded border overflow-hidden bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={a.imagem_url}
                            alt={a.titulo}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded border bg-muted flex items-center justify-center">
                          <Megaphone className="h-6 w-6 text-muted-foreground/40" />
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-medium max-w-xs">
                      {a.titulo}
                      {a.mensagem && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {a.mensagem}
                        </p>
                      )}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">
                      <div>De: {formatarData(a.data_inicio)}</div>
                      {a.data_fim && <div>Até: {formatarData(a.data_fim)}</div>}
                    </td>
                    <td className="p-3">
                      {vigente ? (
                        <Badge
                          variant="outline"
                          className={cn(
                            "border",
                            "bg-green-100 text-green-800 border-green-300"
                          )}
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Exibindo
                        </Badge>
                      ) : a.ativo ? (
                        <Badge
                          variant="outline"
                          className="bg-amber-100 text-amber-800 border-amber-300"
                        >
                          Fora do período
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-gray-100 text-gray-800 border-gray-300"
                        >
                          <XCircle className="h-3 w-3 mr-1" />
                          Desativado
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAlternarAtivo(a)}
                          disabled={processando === a.id}
                          title={a.ativo ? "Desativar" : "Ativar"}
                        >
                          {a.ativo ? "Desativar" : "Ativar"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditar(a)}
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeletar(a)}
                          disabled={processando === a.id}
                          title="Deletar"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <FormAviso
        aberto={modalAberto}
        onFechar={() => {
          setModalAberto(false)
          setEditando(null)
        }}
        onSalvo={handleSalvo}
        avisoParaEditar={editando}
      />
    </div>
  )
}