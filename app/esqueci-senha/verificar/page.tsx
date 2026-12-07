"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Loader2,
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react"

function VerificarContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const emailParam = searchParams.get("email") ?? ""

  const [codigo, setCodigo] = useState("")
  const [novaSenha, setNovaSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState(false)

  useEffect(() => {
    if (!emailParam) {
      router.push("/esqueci-senha")
    }
  }, [emailParam, router])

  function formatarCodigo(valor: string) {
    return valor.replace(/\D/g, "").slice(0, 6)
  }

  async function handleVerificar(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErro(null)

    if (codigo.length !== 6) {
      setErro("O código tem 6 dígitos")
      setLoading(false)
      return
    }

    if (novaSenha.length < 6) {
      setErro("A senha precisa ter no mínimo 6 caracteres")
      setLoading(false)
      return
    }

    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não batem")
      setLoading(false)
      return
    }

    const supabase = createClient()

    // 1. Verifica o código (cria sessão temporária)
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: emailParam,
      token: codigo,
      type: "recovery",
    })

    if (verifyError) {
      if (
        verifyError.message.toLowerCase().includes("expired") ||
        verifyError.message.toLowerCase().includes("invalid")
      ) {
        setErro(
          "Código inválido ou expirado. Clique em 'Reenviar código' pra receber um novo."
        )
      } else {
        setErro(verifyError.message)
      }
      setLoading(false)
      return
    }

    // 2. Atualiza a senha
    const { error: updateError } = await supabase.auth.updateUser({
      password: novaSenha,
    })

    setLoading(false)

    if (updateError) {
      setErro(updateError.message)
      return
    }

    setSucesso(true)

    // Aguarda 2s e vai pra home
    setTimeout(() => {
      router.push("/")
      router.refresh()
    }, 2000)
  }

  if (sucesso) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-3">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
              <ShieldCheck className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold">Senha alterada!</h2>
            <p className="text-sm text-muted-foreground">
              Você já está logado. Redirecionando...
            </p>
            <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Link
            href="/esqueci-senha"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Usar outro e-mail
          </Link>
          <CardTitle className="text-2xl">Digite o código</CardTitle>
          <CardDescription>
            Enviamos um código de 6 dígitos para{" "}
            <strong className="text-foreground">{emailParam}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerificar} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="codigo">Código de 6 dígitos</Label>
              <Input
                id="codigo"
                type="text"
                inputMode="numeric"
                placeholder="000000"
                value={codigo}
                onChange={(e) => setCodigo(formatarCodigo(e.target.value))}
                required
                disabled={loading}
                className="text-center text-2xl font-mono tracking-[0.5em]"
                maxLength={6}
                autoFocus
              />
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="space-y-2">
                <Label htmlFor="novaSenha">
                  Nova senha{" "}
                  <span className="text-xs text-muted-foreground font-normal">
                    (mínimo 6 caracteres)
                  </span>
                </Label>
                <div className="relative">
                  <Input
                    id="novaSenha"
                    type={mostrarSenha ? "text" : "password"}
                    placeholder="Sua nova senha"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    required
                    minLength={6}
                    disabled={loading}
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex={-1}
                  >
                    {mostrarSenha ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmarSenha">Confirmar nova senha</Label>
                <Input
                  id="confirmarSenha"
                  type={mostrarSenha ? "text" : "password"}
                  placeholder="Repita a nova senha"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  required
                  minLength={6}
                  disabled={loading}
                  autoComplete="new-password"
                />
              </div>
            </div>

            {erro && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{erro}</span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Salvar nova senha
            </Button>

            <div className="text-center pt-2">
              <Link
                href="/esqueci-senha"
                className="text-xs text-muted-foreground hover:text-foreground hover:underline"
              >
                Não recebeu o código? Reenviar
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default function VerificarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <VerificarContent />
    </Suspense>
  )
}