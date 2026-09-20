"use client"

import { useState } from "react"
import Link from "next/link"
import { HeartHandshake, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

type Secao = {
  id: string
  titulo: string
  emoji: string
  conteudo: React.ReactNode
}

const secoes: Secao[] = [
  {
    id: "instalar",
    titulo: "Instalar no celular",
    emoji: "📲",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          O app funciona direto no navegador — não precisa baixar na loja.
          Para instalar:
        </p>
        <div className="rounded-lg border bg-background p-3 text-sm space-y-2">
          <p>
            <strong>📱 Android (Chrome):</strong> menu ⋮ → "Instalar app" ou
            "Adicionar à tela inicial"
          </p>
          <p>
            <strong>🍎 iPhone (Safari):</strong> botão Compartilhar → "Adicionar
            à Tela de Início"
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          Depois de instalar, o ícone da velinha 🌿 aparece na tela inicial do
          celular.
        </p>
      </div>
    ),
  },
  {
    id: "cadastro",
    titulo: "Cadastro",
    emoji: "✍️",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">Você pode se cadastrar de duas formas:</p>
        <ul className="text-sm space-y-1 list-disc pl-5">
          <li>
            <strong>Direto pela reserva:</strong> clica em "Reservar" na gira,
            preenche os dados e pronto
          </li>
          <li>
            <strong>Antes de reservar:</strong> clica em "Entrar" → "Criar conta"
          </li>
        </ul>
        <p className="text-sm">
          Sua senha precisa ter pelo menos <strong>6 caracteres</strong> com{" "}
          <strong>letras e números</strong>.
        </p>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>⭐ Prioridade 60+:</strong> se você tem 60 anos ou mais, suas
          reservas são automaticamente marcadas como prioritárias.
        </div>
      </div>
    ),
  },
  {
    id: "reservar",
    titulo: "Reservar uma gira",
    emoji: "📅",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Já logado é <strong>um toque só</strong>: entra na gira e clica em
          "Reservar". O sistema confirma na hora.
        </p>
        <p className="text-sm">
          Você recebe um <strong>número de reserva</strong> (ex: 004) para
          controle.
        </p>
      </div>
    ),
  },
  {
    id: "menu",
    titulo: "O que você encontra no app",
    emoji: "📋",
    conteudo: (
      <div className="rounded-lg border bg-background overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-amber-50">
            <tr>
              <th className="text-left p-3 font-medium text-amber-900">Menu</th>
              <th className="text-left p-3 font-medium text-amber-900">
                O que faz
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <tr>
              <td className="p-3 font-medium">Meus Atendimentos</td>
              <td className="p-3 text-muted-foreground">
                Histórico das suas consultas
              </td>
            </tr>
            <tr>
              <td className="p-3 font-medium">Reservar</td>
              <td className="p-3 text-muted-foreground">
                Ver giras abertas e reservar vaga
              </td>
            </tr>
            <tr>
              <td className="p-3 font-medium">Minhas Reservas</td>
              <td className="p-3 text-muted-foreground">
                Todas as suas reservas
              </td>
            </tr>
            <tr>
              <td className="p-3 font-medium">Pontos Cantados</td>
              <td className="p-3 text-muted-foreground">
                Ouvir e ler os pontos
              </td>
            </tr>
            <tr>
              <td className="p-3 font-medium">Meu Perfil</td>
              <td className="p-3 text-muted-foreground">
                Atualizar seus dados
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: "senha",
    titulo: "Esqueceu a senha?",
    emoji: "🔑",
    conteudo: (
      <div className="space-y-3">
        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>Na tela de login, toca em "Esqueci minha senha"</li>
          <li>Digita seu e-mail</li>
          <li>Você recebe um código de 6 dígitos por e-mail</li>
          <li>Volta ao app, digita o código + nova senha</li>
        </ol>
        <p className="text-sm text-muted-foreground">
          Não achou o e-mail? Olhe na caixa de <strong>spam</strong>. Se não
          conseguir, ligue pro terreiro que o admin reseta pra você.
        </p>
      </div>
    ),
  },
  {
    id: "lgpd",
    titulo: "Privacidade dos seus dados",
    emoji: "🛡️",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Seus dados são protegidos pela LGPD. Você controla o que o terreiro
          pode fazer com eles.
        </p>
        <Link
          href="/ajuda/lgpd"
          className="inline-block text-sm text-amber-700 underline underline-offset-4"
        >
          → Entenda sua privacidade e os 3 níveis de consentimento
        </Link>
      </div>
    ),
  },
]

function AccordionItem({ secao }: { secao: Secao }) {
  const [aberto, setAberto] = useState(false)

  return (
    <div className="rounded-lg border bg-card overflow-hidden transition-shadow hover:shadow-sm">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-amber-50/50"
        aria-expanded={aberto}
      >
        <span className="text-xl shrink-0">{secao.emoji}</span>
        <span className="flex-1 font-semibold text-sm">{secao.titulo}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground shrink-0 transition-transform",
            aberto && "rotate-180"
          )}
        />
      </button>
      {aberto && (
        <div className="px-4 pb-4 pt-1 border-t bg-muted/20">
          <div className="pt-3">{secao.conteudo}</div>
        </div>
      )}
    </div>
  )
}

export default function AjudaConsulentePage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          <HeartHandshake className="h-3.5 w-3.5" />
          Manual do Consulente
        </div>
        <h1 className="text-3xl font-bold text-amber-800 mt-3">
          Como usar o app
        </h1>
        <p className="text-muted-foreground mt-2">
          Clique em um tópico abaixo para ver os detalhes.
        </p>
      </div>

      <div className="space-y-2">
        {secoes.map((s) => (
          <AccordionItem key={s.id} secao={s} />
        ))}
      </div>

      <div className="rounded-lg bg-amber-100/60 border border-amber-200 p-5 text-sm">
        <p className="font-medium text-amber-900 mb-1">
          Ainda com dúvidas?
        </p>
        <p className="text-amber-800">
          Fale com a administração do terreiro pelo telefone ou WhatsApp.
        </p>
      </div>

      <div className="flex gap-3">
        <Link
          href="/ajuda"
          className="text-sm text-amber-700 underline underline-offset-4"
        >
          ← Voltar para a Central de Ajuda
        </Link>
      </div>
    </div>
  )
}