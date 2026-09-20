"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { KeyRound, Copy } from "lucide-react"
import { resetarSenhaConsulente } from "@/app/(app)/consulentes/actions"

function gerarSenhaTemporaria() {
  const palavras = ["gira", "vela", "ponto", "atabaque", "arruda", "guia"]
  const palavra = palavras[Math.floor(Math.random() * palavras.length)]
  const numero = Math.floor(1000 + Math.random() * 9000)
  return `${palavra}${numero}`
}

export function ModalResetarSenha({
  aberto,
  onFechar,
  consulente,
}: {
  aberto: boolean
  onFechar: () => void
  consulente: { id: string; nome: string; email: string | null } | null
}) {
  const [senha, setSenha] = useState("")
  const [pendente, startTransition] = useTransition()

  function handleGerar() {
    setSenha(gerarSenhaTemporaria())
  }

  function handleCopiar() {
    if (!senha) return
    navigator.clipboard.writeText(senha)
    toast.success("Senha copiada!")
  }

  function handleSalvar() {
    if (!consulente) return
    startTransition(async () => {
      const res = await resetarSenhaConsulente(consulente.id, senha)
      if (res.ok) {
        toast.success(`Senha de ${consulente.nome} atualizada!`)
        toast.info(`Nova senha: ${senha}`, { duration: 20000 })
        setSenha("")
        onFechar()
      } else {
        toast.error(res.erro ?? "Erro ao resetar senha")
      }
    })
  }

  function handleFechar() {
    if (pendente) return
    setSenha("")
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={(o) => !o && handleFechar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5" />
            Resetar senha
          </DialogTitle>
          <DialogDescription>
            Define uma nova senha para <strong>{consulente?.nome}</strong>.
            Depois passe pra ele por telefone ou WhatsApp.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite ou gere uma senha"
            />
            <Button type="button" variant="outline" onClick={handleGerar}>
              Gerar
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleCopiar}
              disabled={!senha}
              title="Copiar"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Mínimo 6 caracteres. Use &quot;Gerar&quot; para criar uma senha fácil
            de ditar no telefone.
          </p>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={handleFechar} disabled={pendente}>
            Cancelar
          </Button>
          <Button
            onClick={handleSalvar}
            disabled={pendente || senha.length < 6}
          >
            {pendente ? "Salvando..." : "Resetar senha"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}