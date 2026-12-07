"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { cadastrarConsulente } from "@/lib/actions/cadastro"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { CampoDataNascimento } from "@/components/ui/campo-data-nascimento"
import { validarDataNascimento, dataParaISO } from "@/lib/validar-data"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Check,
  X,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react"

function Requisito({ ok, texto }: { ok: boolean; texto: string }) {
  return (
    <div
      className={`flex items-center gap-2 text-xs ${
        ok ? "text-green-600" : "text-muted-foreground"
      }`}
    >
      {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
      <span>{texto}</span>
    </div>
  )
}

export default function CadastroPage() {
  const router = useRouter()
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const [telefone, setTelefone] = useState("")
  const [cep, setCep] = useState("") // 🆕 Estado para o CEP
  const [diaNasc, setDiaNasc] = useState("")
  const [mesNasc, setMesNasc] = useState("")
  const [anoNasc, setAnoNasc] = useState("")
  const [erroDataNasc, setErroDataNasc] = useState<string | null>(null)
  const [senha, setSenha] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [consentimento, setConsentimento] = useState(true)

  const reqTamanho = senha.length >= 6
  const reqLetra = /[a-zA-Z]/.test(senha)
  const reqNumero = /[0-9]/.test(senha)
  const senhaValida = reqTamanho && reqLetra && reqNumero

  // 🆕 Máscara do telefone (voltou!)
  function formatarTelefone(valor: string) {
    const n = valor.replace(/\D/g, "").slice(0, 11)
    if (n.length <= 2) return n
    if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
    if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro(null)
    setErroDataNasc(null)

    // Valida data de nascimento
    const erroData = validarDataNascimento(diaNasc, mesNasc, anoNasc)
    if (erroData) {
      setErroDataNasc(erroData)
      return
    }

    if (!senhaValida) {
      setErro("A senha precisa atender todos os requisitos.")
      return
    }

    setSalvando(true)

    const formData = new FormData(e.currentTarget)
    formData.set("telefone", telefone)
    formData.set("data_nascimento", dataParaISO(diaNasc, mesNasc, anoNasc))
    formData.set("consentimento", consentimento ? "on" : "off")

    const resultado = await cadastrarConsulente(formData)

    setSalvando(false)

    if (!resultado.ok) {
      setErro(resultado.erro)
      return
    }

    // Redireciona direto para as giras
    router.push("/inicio")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-amber-50">
      <header className="border-b bg-white/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-xl mx-auto px-4 h-16 flex items-center gap-3">
          <Link
            href="/login"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
          <span className="text-muted-foreground">·</span>
          <span className="font-semibold text-amber-700">Criar conta</span>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-6 sm:py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Bem-vindo(a) 🌿</CardTitle>
            <CardDescription>
              Crie sua conta para reservar giras e acompanhar seus atendimentos
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Nome */}
              <div className="space-y-1.5">
                <Label htmlFor="nome" className="text-sm font-medium">
                  Nome completo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nome"
                  name="nome"
                  placeholder="Ex: Maria da Silva"
                  required
                  disabled={salvando}
                  autoComplete="name"
                  className="h-11 text-base"
                />
              </div>

              {/* E-mail */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium">
                  E-mail <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="exemplo@email.com"
                  required
                  disabled={salvando}
                  autoComplete="email"
                  className="h-11 text-base"
                />
              </div>

              {/* Telefone com máscara */}
              <div className="space-y-1.5">
                <Label htmlFor="telefone" className="text-sm font-medium">
                  Telefone <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="telefone"
                  name="telefone"
                  value={telefone}
                  onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  required
                  disabled={salvando}
                  autoComplete="tel"
                  inputMode="tel"
                  className="h-11 text-base"
                />
              </div>

              {/* Data de nascimento */}
              <CampoDataNascimento
                dia={diaNasc}
                mes={mesNasc}
                ano={anoNasc}
                onChangeDia={setDiaNasc}
                onChangeMes={setMesNasc}
                onChangeAno={setAnoNasc}
                erro={erroDataNasc ?? undefined}
                disabled={salvando}
              />

              {/* Endereço (Opcional) */}
              <div className="border-t pt-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Endereço (opcional)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label htmlFor="cep" className="text-sm font-medium">
                      CEP
                    </Label>
                    <Input
                      id="cep"
                      name="cep"
                      value={cep}
                      onChange={(e) => setCep(e.target.value)}
                      placeholder="00000-000"
                      maxLength={9}
                      className="h-11 text-base"
                      inputMode="numeric"
                      disabled={salvando}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="numero" className="text-sm font-medium">
                      Número
                    </Label>
                    <Input
                      id="numero"
                      name="numero"
                      placeholder="Ex: 123 ou s/n"
                      className="h-11 text-base"
                      disabled={salvando}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="logradouro" className="text-sm font-medium">
                    Logradouro (rua/avenida)
                  </Label>
                  <Input
                    id="logradouro"
                    name="logradouro"
                    className="h-11 text-base"
                    disabled={salvando}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bairro" className="text-sm font-medium">
                    Bairro
                  </Label>
                  <Input
                    id="bairro"
                    name="bairro"
                    className="h-11 text-base"
                    disabled={salvando}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-3 space-y-1.5">
                    <Label htmlFor="cidade" className="text-sm font-medium">
                      Cidade
                    </Label>
                    <Input
                      id="cidade"
                      name="cidade"
                      className="h-11 text-base"
                      disabled={salvando}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="estado" className="text-sm font-medium">
                      UF
                    </Label>
                    <Input
                      id="estado"
                      name="estado"
                      maxLength={2}
                      placeholder="SP"
                      className="h-11 text-base uppercase"
                      disabled={salvando}
                    />
                  </div>
                </div>
              </div>

              {/* Senha */}
              <div className="border-t pt-5 space-y-1.5">
                <Label htmlFor="senha" className="text-sm font-medium">
                  Crie uma senha <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="senha"
                    name="senha"
                    type={mostrarSenha ? "text" : "password"}
                    placeholder="Ex: terreiro2026"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required
                    disabled={salvando}
                    autoComplete="new-password"
                    className="h-11 text-base pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                    tabIndex={-1}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {mostrarSenha ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>

                <div className="mt-2 space-y-1">
                  <Requisito ok={reqTamanho} texto="Pelo menos 6 caracteres" />
                  <Requisito ok={reqLetra} texto="Pelo menos 1 letra" />
                  <Requisito ok={reqNumero} texto="Pelo menos 1 número" />
                </div>
              </div>

              {/* LGPD */}
              <div className="border-t pt-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <Label
                    htmlFor="consentimento"
                    className={`text-sm font-medium cursor-pointer ${
                      consentimento ? "text-green-600" : "text-amber-600"
                    }`}
                  >
                    Consentimento LGPD <span className="text-red-500">*</span>
                  </Label>
                  <Switch
                    id="consentimento"
                    checked={consentimento}
                    onCheckedChange={setConsentimento}
                    disabled={salvando}
                  />
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-xs text-amber-700 hover:text-amber-900 hover:underline transition-colors"
                    >
                      <ShieldCheck className="h-3 w-3" />
                      Por que pedimos isso?
                    </button>
                  </DialogTrigger>
                  <DialogContent className="w-[calc(100vw-1rem)] max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2 text-amber-800">
                        <ShieldCheck className="h-5 w-5" />
                        Por que pedimos seus dados?
                      </DialogTitle>
                      <DialogDescription>
                        Entenda como protegemos suas informações (LGPD).
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 text-sm">
                      <section>
                        <h3 className="font-semibold text-amber-800 mb-1">
                          🌿 O que é a LGPD?
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                          A <strong>Lei Geral de Proteção de Dados</strong>{" "}
                          garante que você saiba quais dados seus são coletados,
                          para quê, e que possa pedir a exclusão a qualquer
                          momento.
                        </p>
                      </section>

                      <section>
                        <h3 className="font-semibold text-amber-800 mb-1">
                          📋 Que dados pedimos?
                        </h3>
                        <ul className="text-muted-foreground space-y-1 list-disc pl-5">
                          <li>
                            <strong>Nome e e-mail</strong> — para identificação
                            e acesso ao app
                          </li>
                          <li>
                            <strong>Telefone</strong> — para avisos sobre giras
                          </li>
                          <li>
                            <strong>Data de nascimento</strong> — para
                            prioridade 60+
                          </li>
                        </ul>
                      </section>

                      <section>
                        <h3 className="font-semibold text-amber-800 mb-1">
                          🔒 Como protegemos
                        </h3>
                        <ul className="text-muted-foreground space-y-1 list-disc pl-5">
                          <li>Senha criptografada — ninguém vê</li>
                          <li>Servidor no Brasil (São Paulo)</li>
                          <li>Só você acessa seus dados pessoais</li>
                          <li>Você pode pedir exclusão a qualquer momento</li>
                        </ul>
                      </section>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {erro && (
                <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200 flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{erro}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={salvando || !consentimento || !senhaValida}
                className="w-full h-12 text-base bg-green-600 hover:bg-green-700"
              >
                {salvando ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Criando sua conta...
                  </>
                ) : (
                  "Criar minha conta"
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                Já tem cadastro?{" "}
                <Link
                  href="/login"
                  className="text-primary hover:underline font-medium"
                >
                  Faça login
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}