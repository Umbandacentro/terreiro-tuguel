"use client"

import { useState } from "react"
import Link from "next/link"
import {
  reservarPublico,
  reservarComoLogado,
  type ReservaPublicaResult,
} from "@/app/gira/[id]/actions"
import { compartilhar } from "@/lib/share"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CampoDataNascimento } from "@/components/ui/campo-data-nascimento"
import { validarDataNascimento, dataParaISO } from "@/lib/validar-data"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  HelpCircle,
  Lock,
  Eye,
  EyeOff,
  Check,
  X,
  Info,
  Share2,
  ShieldCheck,
  Pencil,
} from "lucide-react"
import { cn } from "@/lib/utils"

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

type ConsulenteLogado = {
  id: string
  nome: string
  email: string
  telefone: string | null
}

const CORES_STATUS: Record<string, string> = {
  planejada: "bg-gray-100 text-gray-800 border-gray-300",
  aberta: "bg-green-100 text-green-800 border-green-300",
  lotada: "bg-amber-100 text-amber-800 border-amber-300",
  realizada: "bg-blue-100 text-blue-800 border-blue-300",
  cancelada: "bg-red-100 text-red-800 border-red-300",
}

export function DetalhesGiraPublica({
  gira,
  totalReservas,
  consulenteLogado,
  jaTemReserva,
  userLogado,
}: {
  gira: Gira
  totalReservas: number
  consulenteLogado: ConsulenteLogado | null
  jaTemReserva: boolean
  userLogado: { email: string } | null
}) {
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState<{
    numero: number
    jaExistia: boolean
    email: string
  } | null>(null)

  const [telefone, setTelefone] = useState("")
  const [diaNasc, setDiaNasc] = useState("")
  const [mesNasc, setMesNasc] = useState("")
  const [anoNasc, setAnoNasc] = useState("")
  const [erroDataNasc, setErroDataNasc] = useState<string | null>(null)
  const [consentimento, setConsentimento] = useState(true)
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [senha, setSenha] = useState("")

  const reqTamanho = senha.length >= 6
  const reqLetra = /[a-zA-Z]/.test(senha)
  const reqNumero = /[0-9]/.test(senha)
  const senhaValida = reqTamanho && reqLetra && reqNumero

  const logadoSemConsulente = !!userLogado && !consulenteLogado

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-")
    const meses = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
    ]
    return `${dia} de ${meses[parseInt(mes) - 1]} de ${ano}`
  }

  function formatarTelefone(valor: string) {
    const n = valor.replace(/\D/g, "").slice(0, 11)
    if (n.length <= 2) return n
    if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
    if (n.length <= 10)
      return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
  }

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.href : ""

    const resultado = await compartilhar({
      title: gira.titulo,
      text: `Confira esta gira: ${gira.titulo}`,
      url,
    })

    if (resultado === "copiado") {
      toast.success("Link copiado!", {
        description: "Cole onde quiser compartilhar.",
      })
    } else if (resultado === "erro") {
      toast.error("Não foi possível compartilhar")
    }
  }

  async function handleSubmitPublico(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErroDataNasc(null)

    const erroData = validarDataNascimento(diaNasc, mesNasc, anoNasc)
    if (erroData) {
      setErroDataNasc(erroData)
      return
    }

    if (!senhaValida) {
      setErro("A senha precisa atender todos os requisitos abaixo.")
      return
    }

    setSalvando(true)
    setErro(null)

    const formData = new FormData(e.currentTarget)
    formData.set("gira_id", gira.id)
    formData.set("telefone", telefone)
    formData.set("data_nascimento", dataParaISO(diaNasc, mesNasc, anoNasc))
    formData.set("consentimento", consentimento ? "on" : "off")

    const resultado: ReservaPublicaResult = await reservarPublico(formData)

    setSalvando(false)

    if ("error" in resultado) {
      setErro(resultado.error)
      return
    }

    setSucesso({
      numero: resultado.numero,
      jaExistia: resultado.jaExistia,
      email: resultado.email,
    })
  }

  async function handleReservarLogado() {
    setSalvando(true)
    setErro(null)

    const resultado = await reservarComoLogado(gira.id)

    setSalvando(false)

    if ("error" in resultado) {
      setErro(resultado.error)
      return
    }

    setSucesso({
      numero: resultado.numero,
      jaExistia: resultado.jaExistia,
      email: resultado.email,
    })
  }

  const hoje = new Date().toISOString().split("T")[0]
  const podeReservar = gira.status === "aberta" && gira.data >= hoje
  const lotada =
    gira.capacidade_atendimentos !== null &&
    totalReservas >= gira.capacidade_atendimentos

  if (sucesso) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-6 w-6" />
              {sucesso.jaExistia
                ? "Você já tinha reserva!"
                : "Reserva confirmada!"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                Sua senha de atendimento é
              </p>
              <p className="text-5xl font-bold font-mono text-primary">
                {sucesso.numero.toString().padStart(3, "0")}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Guarde este número — é por ele que você será chamado no dia.
              </p>
            </div>

            {!consulenteLogado && (
              <div className="border-t pt-4 space-y-3">
                <p className="font-medium">Como acessar depois</p>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                  <li>
                    Acesse <strong className="text-foreground">/login</strong>{" "}
                    quando quiser ver suas reservas
                  </li>
                  <li>
                    Use seu e-mail:{" "}
                    <strong className="text-foreground break-all">
                      {sucesso.email}
                    </strong>
                  </li>
                  <li>E a senha que você acabou de criar</li>
                </ol>
              </div>
            )}

            {!consulenteLogado && (
              <div className="rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-3">
                <p className="text-xs text-blue-800 dark:text-blue-200">
                  💡 <strong>Guarde sua senha!</strong> Você vai precisar dela
                  pra entrar da próxima vez. Se esquecer, clique em{" "}
                  <strong>"Esqueci minha senha"</strong> na tela de login.
                </p>
              </div>
            )}

            <div className="space-y-2 pt-2">
              {consulenteLogado ? (
                <Button asChild className="w-full h-11 bg-green-600 hover:bg-green-700">
                  <Link href="/minhas-reservas">Ver minhas reservas</Link>
                </Button>
              ) : (
                <Button asChild className="w-full h-11 bg-green-600 hover:bg-green-700">
                  <Link href="/login">Ir para o login</Link>
                </Button>
              )}
              <Button asChild variant="outline" className="w-full h-11">
                <Link href="/">Voltar para as giras</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="default" asChild className="shrink-0 h-11">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Voltar para giras</span>
              <span className="sm:hidden">Voltar</span>
            </Link>
          </Button>

          <Button
            onClick={handleShare}
            className="bg-blue-600 hover:bg-blue-700 text-white shrink-0 h-11"
            size="default"
            title="Compartilhar esta gira"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Compartilhar
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {gira.imagem_divulgacao_url ? (
            <div className="w-full sm:w-48 aspect-square sm:aspect-auto sm:h-48 rounded-lg overflow-hidden bg-muted shrink-0">
              <img
                src={gira.imagem_divulgacao_url}
                alt={gira.titulo}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-full sm:w-48 sm:h-48 rounded-lg bg-muted flex items-center justify-center shrink-0 aspect-square sm:aspect-auto">
              <CalendarDays className="h-12 w-12 text-muted-foreground/30" />
            </div>
          )}

          <div className="flex-1 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h1 className="text-2xl font-bold">{gira.titulo}</h1>
              <Badge
                variant="outline"
                className={cn("border shrink-0", CORES_STATUS[gira.status])}
              >
                {gira.status}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-4 w-4" />
                {formatarData(gira.data)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {gira.hora_inicio.substring(0, 5)}
                {gira.hora_fim && ` - ${gira.hora_fim.substring(0, 5)}`}
              </span>
              {gira.local && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {gira.local}
                </span>
              )}
              {gira.capacidade_atendimentos && (
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {totalReservas} / {gira.capacidade_atendimentos} vagas
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {gira.tipo && <Badge variant="secondary">{gira.tipo}</Badge>}
              {gira.orixas && (
                <Badge variant="default">Homenagem: {gira.orixas.nome}</Badge>
              )}
              {gira.linhas_dedicadas?.map((l) => (
                <Badge key={l} variant="outline">
                  {l}
                </Badge>
              ))}
            </div>

            {gira.observacoes && (
              <div className="border-t pt-3 mt-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                  Observações
                </p>
                <p className="text-sm whitespace-pre-wrap">
                  {gira.observacoes}
                </p>
              </div>
            )}
          </div>
        </div>

        {podeReservar && !lotada ? (
          logadoSemConsulente ? (
            // ============ ADMIN/MEMBRO LOGADO ============
            <Card>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                  <div className="space-y-2">
                    <p className="font-medium">
                      Você está logado como admin/membro
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Esta reserva é para <strong>consulentes</strong>. Se você
                      quer reservar como consulente (para ser atendido por uma
                      entidade), use uma conta de consulente ou peça pra
                      alguém do terreiro fazer o cadastro.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Logado como: <strong>{userLogado?.email}</strong>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : consulenteLogado ? (
            // ============ CONSULENTE LOGADO ============
            <Card>
              <CardHeader>
                <CardTitle>Olá, {consulenteLogado.nome}!</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {jaTemReserva
                    ? "Você já tem reserva nesta gira."
                    : "Confirme sua reserva para esta gira."}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {jaTemReserva ? (
                  <div className="rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-3">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      Você já reservou um horário para esta gira. Confira em{" "}
                      <Link
                        href="/minhas-reservas"
                        className="font-medium underline"
                      >
                        Minhas Reservas
                      </Link>
                      .
                    </p>
                  </div>
                ) : (
                  <>
                    {/* 🆕 Resumo dos dados com botão de editar */}
                    <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-4 border space-y-2">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium text-muted-foreground">
                          Seus dados de cadastro:
                        </p>
                        <Button variant="link" size="sm" className="h-auto p-0 text-amber-600" asChild>
                          <Link href="/meu-perfil">
                            <Pencil className="h-3 w-3 mr-1" /> Editar
                          </Link>
                        </Button>
                      </div>
                      <div className="text-sm space-y-1">
                        <p><span className="text-muted-foreground">Nome:</span> {consulenteLogado.nome}</p>
                        <p><span className="text-muted-foreground">E-mail:</span> {consulenteLogado.email}</p>
                        {consulenteLogado.telefone && (
                          <p><span className="text-muted-foreground">Telefone:</span> {consulenteLogado.telefone}</p>
                        )}
                      </div>
                    </div>

                    {erro && (
                      <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
                        {erro}
                      </div>
                    )}

                    <Button
                      onClick={handleReservarLogado}
                      className="w-full bg-green-600 hover:bg-green-700 h-12 text-base"
                      size="lg"
                      disabled={salvando}
                    >
                      {salvando ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Reservando...
                        </>
                      ) : (
                        "Confirmar reserva"
                      )}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            // ============ VISITANTE (form de cadastro) ============
            <Card>
              <CardHeader>
                <CardTitle>Reservar atendimento</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Preencha seus dados. Você vai usar o e-mail e a senha pra
                  acessar sua conta depois.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitPublico} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label htmlFor="nome" className="text-sm font-medium">
                        Nome completo <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="nome"
                        name="nome"
                        placeholder="Seu nome"
                        required
                        disabled={salvando}
                        autoComplete="name"
                        className="h-11 text-base"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email" className="text-sm font-medium">
                        E-mail <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="seu@email.com"
                        required
                        disabled={salvando}
                        autoComplete="email"
                        className="h-11 text-base"
                      />
                    </div>

                    <div>
                      <Label htmlFor="telefone" className="text-sm font-medium">
                        Telefone <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="telefone"
                        name="telefone"
                        value={telefone}
                        onChange={(e) =>
                          setTelefone(formatarTelefone(e.target.value))
                        }
                        placeholder="(11) 99999-9999"
                        required
                        disabled={salvando}
                        autoComplete="tel"
                        inputMode="tel"
                        className="h-11 text-base"
                      />
                    </div>

                    <div className="md:col-span-2">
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
                    </div>

                    <div className="md:col-span-2 border-t pt-4">
                      <Label htmlFor="senha" className="text-sm font-medium">
                        Crie uma senha <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative mt-1.5">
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
                          aria-label={
                            mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                          }
                        >
                          {mostrarSenha ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>

                      <div className="mt-2 space-y-1">
                        <Requisito
                          ok={reqTamanho}
                          texto="Pelo menos 6 caracteres"
                        />
                        <Requisito
                          ok={reqLetra}
                          texto="Pelo menos 1 letra (a-z)"
                        />
                        <Requisito
                          ok={reqNumero}
                          texto="Pelo menos 1 número (0-9)"
                        />
                      </div>

                      <p className="text-xs text-muted-foreground mt-2">
                        Guarde bem essa senha. Você vai usar ela pra acessar
                        a sua conta da próxima vez.
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Label
                          htmlFor="consentimento"
                          className={`text-sm font-medium ${
                            consentimento
                              ? "text-green-600"
                              : "text-amber-600"
                          }`}
                        >
                          Consentimento LGPD <span className="text-red-500">*</span>
                        </Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">
                                A LGPD exige consentimento explícito para
                                armazenar seus dados pessoais e os registros
                                de atendimento. Você pode solicitar a exclusão
                                dos dados a qualquer momento.
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Switch
                        id="consentimento"
                        checked={consentimento}
                        onCheckedChange={setConsentimento}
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
                              garante que você saiba quais dados seus são
                              coletados, para quê, e que possa pedir a exclusão
                              a qualquer momento.
                            </p>
                          </section>

                          <section>
                            <h3 className="font-semibold text-amber-800 mb-1">
                              📋 Que dados pedimos?
                            </h3>
                            <ul className="text-muted-foreground space-y-1 list-disc pl-5">
                              <li>
                                <strong>Nome e e-mail</strong> — para
                                identificação e acesso ao app
                              </li>
                              <li>
                                <strong>Telefone</strong> — para avisos sobre
                                giras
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
                              <li>Senha criptografada — ninguém vê, nem o admin</li>
                              <li>Servidor no Brasil (São Paulo)</li>
                              <li>Só você acessa seus dados pessoais</li>
                              <li>Você pode pedir exclusão a qualquer momento</li>
                            </ul>
                          </section>

                          <section className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                            <p className="text-amber-900 text-xs">
                              <strong>💡 Dica:</strong> se quiser ler a
                              explicação completa (com os 3 níveis de
                              consentimento), acesse{" "}
                              <Link
                                href="/ajuda/lgpd"
                                className="underline font-medium"
                              >
                                a página de ajuda
                              </Link>{" "}
                              depois que terminar seu cadastro.
                            </p>
                          </section>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  {erro && (
                    <div className="rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-800 dark:text-red-200">
                      {erro}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700 h-12 text-base"
                    size="lg"
                    disabled={salvando || !consentimento || !senhaValida}
                  >
                    {salvando ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Reservando...
                      </>
                    ) : (
                      "Confirmar reserva"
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
          )
        ) : (
          // ============ GIRA FECHADA/LOTADA ============
          <Card>
            <CardContent className="p-8 text-center space-y-2">
              <Lock className="h-12 w-12 mx-auto text-muted-foreground" />
              <p className="font-medium">
                {lotada
                  ? "Esta gira já está lotada"
                  : gira.status === "realizada"
                  ? "Esta gira já foi realizada"
                  : gira.status === "cancelada"
                  ? "Esta gira foi cancelada"
                  : "As reservas para esta gira estão encerradas"}
              </p>
              <p className="text-sm text-muted-foreground">
                Confira outras giras disponíveis
              </p>
              <Button asChild variant="outline" className="h-11">
                <Link href="/">Ver outras giras</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

function Requisito({ ok, texto }: { ok: boolean; texto: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-xs",
        ok ? "text-green-600" : "text-muted-foreground"
      )}
    >
      {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
      <span>{texto}</span>
    </div>
  )
}