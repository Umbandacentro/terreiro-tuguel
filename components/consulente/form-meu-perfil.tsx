"use client"

import { useState } from "react"
import { buscarCEP, formatarCEP } from "@/lib/cep"
import { atualizarMeuPerfil, trocarMinhaSenha } from "@/lib/actions/perfil"
import { CampoDataNascimento } from "@/components/ui/campo-data-nascimento"
import { validarDataNascimento, dataParaISO, isoParaCampos } from "@/lib/validar-data"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  Loader2,
  Search,
  Save,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react"

type Consulente = {
  id: string
  nome: string
  email: string | null
  telefone: string | null
  cep: string | null
  logradouro: string | null
  numero: string | null
  complemento: string | null
  bairro: string | null
  cidade: string | null
  estado: string | null
  data_nascimento: string | null
  consentimento_nivel: string | null
}

const NIVEIS_LGPD = [
  {
    valor: "completo",
    label: "Completo",
    desc: "Autorizo armazenar dados e histórico de atendimentos",
  },
  {
    valor: "parcial",
    label: "Parcial",
    desc: "Autorizo armazenar apenas meus dados de contato (sem atendimentos)",
  },
  {
    valor: "negado",
    label: "Negado",
    desc: "Não autorizo armazenar histórico de atendimentos",
  },
]

function Campo({
  label,
  htmlFor,
  dica,
  children,
  obrigatorio,
}: {
  label: string
  htmlFor?: string
  dica?: string
  children: React.ReactNode
  obrigatorio?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {obrigatorio && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {dica && <p className="text-xs text-muted-foreground">{dica}</p>}
    </div>
  )
}

export function FormMeuPerfil({ consulente }: { consulente: Consulente }) {
  const [nome, setNome] = useState(consulente.nome)
  const [telefone, setTelefone] = useState(consulente.telefone ?? "")
  const [cep, setCep] = useState(consulente.cep ?? "")
  const [logradouro, setLogradouro] = useState(consulente.logradouro ?? "")
  const [numero, setNumero] = useState(consulente.numero ?? "")
  const [complemento, setComplemento] = useState(consulente.complemento ?? "")
  const [bairro, setBairro] = useState(consulente.bairro ?? "")
  const [cidade, setCidade] = useState(consulente.cidade ?? "")
  const [estado, setEstado] = useState(consulente.estado ?? "")

  const dataInicial = isoParaCampos(consulente.data_nascimento)
  const [diaNasc, setDiaNasc] = useState(dataInicial.dia)
  const [mesNasc, setMesNasc] = useState(dataInicial.mes)
  const [anoNasc, setAnoNasc] = useState(dataInicial.ano)
  const [erroData, setErroData] = useState<string | null>(null)

  const [nivelLgpd, setNivelLgpd] = useState<string>(
    consulente.consentimento_nivel ?? "completo"
  )

  const [novaSenha, setNovaSenha] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)

  const [buscandoCep, setBuscandoCep] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [salvandoSenha, setSalvandoSenha] = useState(false)

  const senhaValida =
    novaSenha.length >= 6 &&
    /[a-zA-Z]/.test(novaSenha) &&
    /[0-9]/.test(novaSenha)

  function formatarTelefone(valor: string) {
    const n = valor.replace(/\D/g, "").slice(0, 11)
    if (n.length <= 2) return n
    if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`
    if (n.length <= 10)
      return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`
    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`
  }

  async function buscarEnderecoPorCep(cepValor: string) {
    const cepLimpo = cepValor.replace(/\D/g, "")
    if (cepLimpo.length !== 8) return

    setBuscandoCep(true)
    const endereco = await buscarCEP(cepLimpo)
    setBuscandoCep(false)

    if (!endereco) {
      toast.error("CEP não encontrado")
      return
    }

    setLogradouro(endereco.logradouro)
    setBairro(endereco.bairro)
    setCidade(endereco.cidade)
    setEstado(endereco.estado)
    toast.success("Endereço preenchido!")
  }

  function handleCepChange(valor: string) {
    const formatado = formatarCEP(valor)
    setCep(formatado)

    const cepLimpo = formatado.replace(/\D/g, "")
    if (cepLimpo.length === 8) {
      buscarEnderecoPorCep(formatado)
    }
  }

  function handleLupaClick() {
    buscarEnderecoPorCep(cep)
  }

  async function handleSalvarDados() {
    setErroData(null)

    // 🆕 Valida número (aceita "s/n")
    if (!numero.trim()) {
      toast.error("Preencha o número do endereço (ou 's/n' se não tiver)")
      return
    }

    let dataNascISO: string | null = null
    if (diaNasc || mesNasc || anoNasc) {
      const erro = validarDataNascimento(diaNasc, mesNasc, anoNasc)
      if (erro) {
        setErroData(erro)
        return
      }
      dataNascISO = dataParaISO(diaNasc, mesNasc, anoNasc)
    }

    setSalvando(true)

    const res = await atualizarMeuPerfil({
      nome,
      telefone: telefone || null,
      cep: cep || null,
      logradouro: logradouro || null,
      numero: numero.trim(),
      complemento: complemento || null,
      bairro: bairro || null,
      cidade: cidade || null,
      estado: estado || null,
      data_nascimento: dataNascISO,
      consentimento_nivel: nivelLgpd as "completo" | "parcial" | "negado",
    })

    setSalvando(false)

    if (res.ok) {
      toast.success("Dados atualizados!")
    } else {
      toast.error(res.erro ?? "Erro ao salvar")
    }
  }

  async function handleTrocarSenha() {
    if (!senhaValida) {
      toast.error("A senha precisa ter 6+ caracteres, 1 letra e 1 número")
      return
    }

    setSalvandoSenha(true)
    const res = await trocarMinhaSenha(novaSenha)
    setSalvandoSenha(false)

    if (res.ok) {
      toast.success("Senha alterada com sucesso!")
      setNovaSenha("")
    } else {
      toast.error(res.erro ?? "Erro ao trocar senha")
    }
  }

  return (
    <div className="space-y-6">
      {/* DADOS PESSOAIS */}
      <div className="space-y-4">
        <Campo label="Nome completo" htmlFor="nome" obrigatorio>
          <Input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="h-11 text-base"
            disabled={salvando}
          />
        </Campo>

        <Campo label="E-mail" dica="Para alterar, fale com o dirigente">
          <Input
            value={consulente.email ?? "—"}
            className="h-11 text-base bg-muted"
            disabled
          />
        </Campo>

        <Campo label="Telefone" htmlFor="telefone">
          <Input
            id="telefone"
            value={telefone}
            onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
            placeholder="(11) 99999-9999"
            className="h-11 text-base"
            inputMode="tel"
            disabled={salvando}
          />
        </Campo>
      </div>

      {/* ENDEREÇO */}
      <div className="border-t pt-5 space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Endereço
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Campo
              label="CEP"
              htmlFor="cep"
              dica="Preenche o resto automaticamente ao digitar 8 dígitos"
            >
              <div className="flex gap-2">
                <Input
                  id="cep"
                  value={cep}
                  onChange={(e) => handleCepChange(e.target.value)}
                  placeholder="00000-000"
                  maxLength={9}
                  className="h-11 text-base"
                  inputMode="numeric"
                  disabled={salvando}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleLupaClick}
                  disabled={buscandoCep || cep.replace(/\D/g, "").length !== 8}
                  className="h-11 w-11 shrink-0"
                  title="Buscar CEP"
                >
                  {buscandoCep ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </Campo>
          </div>

          <Campo
            label="Número"
            htmlFor="numero"
            dica="Se não tiver, escreva 's/n'"
            obrigatorio
          >
            <Input
              id="numero"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="Ex: 123 ou s/n"
              className="h-11 text-base"
              disabled={salvando}
            />
          </Campo>
        </div>

        <Campo label="Logradouro" htmlFor="logradouro">
          <Input
            id="logradouro"
            value={logradouro}
            onChange={(e) => setLogradouro(e.target.value)}
            className="h-11 text-base"
            disabled={salvando}
          />
        </Campo>

        <Campo label="Complemento" htmlFor="complemento">
          <Input
            id="complemento"
            value={complemento}
            onChange={(e) => setComplemento(e.target.value)}
            placeholder="Apto, bloco..."
            className="h-11 text-base"
            disabled={salvando}
          />
        </Campo>

        <Campo label="Bairro" htmlFor="bairro">
          <Input
            id="bairro"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            className="h-11 text-base"
            disabled={salvando}
          />
        </Campo>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-3">
            <Campo label="Cidade" htmlFor="cidade">
              <Input
                id="cidade"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="h-11 text-base"
                disabled={salvando}
              />
            </Campo>
          </div>
          <Campo label="UF" htmlFor="estado">
            <Input
              id="estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value.toUpperCase())}
              maxLength={2}
              placeholder="SP"
              className="h-11 text-base"
              disabled={salvando}
            />
          </Campo>
        </div>
      </div>

      {/* DATA DE NASCIMENTO */}
      <div className="border-t pt-5">
        <CampoDataNascimento
          dia={diaNasc}
          mes={mesNasc}
          ano={anoNasc}
          onChangeDia={setDiaNasc}
          onChangeMes={setMesNasc}
          onChangeAno={setAnoNasc}
          erro={erroData ?? undefined}
          disabled={salvando}
        />
      </div>

      {/* LGPD */}
      <div className="border-t pt-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-amber-700" />
          <h3 className="text-sm font-semibold">Consentimento LGPD</h3>
        </div>

        <div className="space-y-2">
          {NIVEIS_LGPD.map((n) => (
            <label
              key={n.valor}
              className={`flex items-start gap-3 cursor-pointer rounded-lg border p-3.5 transition-colors ${
                nivelLgpd === n.valor
                  ? n.valor === "completo"
                    ? "border-green-500 bg-green-50 dark:bg-green-950"
                    : n.valor === "parcial"
                    ? "border-amber-500 bg-amber-50 dark:bg-amber-950"
                    : "border-red-500 bg-red-50 dark:bg-red-950"
                  : "border-border hover:bg-accent/50"
              }`}
            >
              <input
                type="radio"
                name="nivel_lgpd"
                checked={nivelLgpd === n.valor}
                onChange={() => setNivelLgpd(n.valor)}
                className="mt-1 h-4 w-4 shrink-0"
                disabled={salvando}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{n.label}</p>
                <p className="text-xs text-muted-foreground">{n.desc}</p>
              </div>
            </label>
          ))}
        </div>

        {nivelLgpd !== "completo" && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-3">
            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-800 dark:text-amber-200">
              Com consentimento {nivelLgpd === "parcial" ? "parcial" : "negado"},
              o terreiro <strong>não poderá registrar novos atendimentos</strong>{" "}
              pra você.
            </p>
          </div>
        )}
      </div>

      {/* BOTÃO SALVAR DADOS */}
      <div className="border-t pt-5 flex justify-end">
        <Button
          onClick={handleSalvarDados}
          disabled={salvando}
          className="h-11 w-full sm:w-auto"
        >
          {salvando ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Salvar dados
            </>
          )}
        </Button>
      </div>

      {/* TROCAR SENHA */}
      <div className="border-t pt-5 space-y-3">
        <div className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-amber-700" />
          <h3 className="text-sm font-semibold">Alterar senha</h3>
        </div>

        <Campo
          label="Nova senha"
          htmlFor="nova-senha"
          dica="Mínimo 6 caracteres, com 1 letra e 1 número"
        >
          <div className="relative">
            <Input
              id="nova-senha"
              type={mostrarSenha ? "text" : "password"}
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Ex: terreiro2026"
              className="h-11 text-base pr-12"
              autoComplete="new-password"
              disabled={salvandoSenha}
            />
            <button
              type="button"
              onClick={() => setMostrarSenha(!mostrarSenha)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
              tabIndex={-1}
            >
              {mostrarSenha ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </Campo>

        <div className="flex justify-end">
          <Button
            onClick={handleTrocarSenha}
            disabled={!senhaValida || salvandoSenha}
            variant="outline"
            className="h-11 w-full sm:w-auto"
          >
            {salvandoSenha ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Alterando...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Alterar senha
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}