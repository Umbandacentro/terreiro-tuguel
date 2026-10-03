"use client"

import { useState } from "react"
import Link from "next/link"
import { HeartHandshake, ChevronDown, Info } from "lucide-react"
import { cn } from "@/lib/utils"

type Secao = {
  id: string
  titulo: string
  emoji: string
  conteudo: React.ReactNode
}

const secoes: Secao[] = [
  {
    id: "oque-e",
    titulo: "O que é este app (e o que NÃO é)",
    emoji: "🌿",
    conteudo: (
      <div className="space-y-3">
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <p className="font-semibold text-amber-900 mb-1 flex items-center gap-2">
            <Info className="h-4 w-4" />
            Importante
          </p>
          <p className="text-amber-800">
            Este app <strong>NÃO é atendimento online</strong>. O atendimento
            acontece <strong>presencialmente, no terreiro, no dia da gira</strong>.
          </p>
        </div>

        <p className="text-sm">
          Este aplicativo é uma ferramenta para o terreiro se organizar melhor.
          Ele serve pra:
        </p>

        <ul className="text-sm space-y-2 list-disc pl-5">
          <li>
            <strong>Reservar sua vaga</strong> nas giras — antes do dia, sem
            precisar ligar ou mandar mensagem
          </li>
          <li>
            <strong>Registrar o que foi dito pra você</strong> durante o
            atendimento presencial na gira (feito pelo cambone)
          </li>
          <li>
            <strong>Consultar depois</strong> o que foi falado, caso você
            esqueça ou tenha dúvidas
          </li>
          <li>
            <strong>Acompanhar sua vida no terreiro</strong> — reservas, histórico
            de atendimentos, pontos cantados e mais
          </li>
        </ul>

        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="text-muted-foreground">
            💡 Pense assim: o app é o <strong>caderno do terreiro</strong>,
            organizado e digital. A gira em si continua acontecendo do mesmo
            jeito — no chão do terreiro, com a corrente reunida.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "cadastro",
    titulo: "Como se cadastrar",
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
            <strong>Antes de reservar:</strong> clica em "Entrar" → "Não tem
            cadastro? Clique aqui"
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

        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <p className="font-semibold text-amber-900 mb-1">
            🎫 Sua senha de atendimento
          </p>
          <p className="text-amber-800">
            Ao reservar, o sistema gera <strong>automaticamente um número</strong>{" "}
            (ex: 004) — que é a <strong>sua senha de atendimento</strong>.
          </p>
          <p className="text-amber-800 mt-2">
            Esse número segue a <strong>ordem de cadastro</strong> (quem reservou
            primeiro recebe o número menor). É por ele que o atendimento é
            organizado no dia da gira.
          </p>
        </div>

        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="font-medium mb-1">📌 Como funciona no dia:</p>
          <ul className="text-sm space-y-1 list-disc pl-5 text-muted-foreground">
            <li>
              Sua senha fica salva em <strong>Minhas Reservas</strong>
            </li>
            <li>
              Chegando no terreiro, é por ela que você é chamado
            </li>
            <li>
              <strong>Prioritários (60+)</strong> são organizados antes, com
              respeito ao Estatuto do Idoso
            </li>
          </ul>
        </div>

        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="text-muted-foreground">
            📌 <strong>Sua reserva garante sua vaga</strong>, mas o atendimento
            em si é presencial. Se não puder ir, cancele em{" "}
            <strong>Minhas Reservas</strong> para liberar pra outra pessoa.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "meus-atendimentos",
    titulo: "Meus Atendimentos",
    emoji: "📖",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Aqui fica <strong>tudo o que foi dito pra você</strong> durante os
          atendimentos nas giras passadas.
        </p>
        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>✅ Pra que serve:</strong> se você esqueceu uma recomendação,
          quer reler o que a entidade falou, ou ficou na dúvida depois — está
          tudo salvo aqui, na hora que quiser.
        </div>
        <p className="text-sm">
          Cada atendimento mostra: <strong>data</strong>,{" "}
          <strong>entidade que atendeu</strong>, <strong>o que foi falado</strong>{" "}
          e <strong>recomendações</strong>.
        </p>
        <p className="text-sm text-muted-foreground">
          Seu histórico é <strong>privado</strong>: só você e o terreiro veem.
          Ninguém mais acessa.
        </p>
      </div>
    ),
  },
  {
    id: "minhas-reservas",
    titulo: "Minhas Reservas",
    emoji: "✅",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Todas as reservas que você já fez — futuras e passadas — com status de
          cada uma.
        </p>
        <ul className="text-sm space-y-1 list-disc pl-5">
          <li>
            <strong>Confirmada:</strong> sua vaga está garantida
          </li>
          <li>
            <strong>Atendeu:</strong> você foi e recebeu o atendimento
          </li>
          <li>
            <strong>Cancelada:</strong> você (ou o terreiro) cancelou
          </li>
        </ul>
        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="text-muted-foreground">
            🎫 Aqui também fica a <strong>sua senha de atendimento</strong> (o
            número da reserva), caso você precise conferir antes de ir no
            terreiro.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "orixas",
    titulo: "Orixás",
    emoji: "☀️",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Um espaço para conhecer os <strong>Orixás</strong> — as divindades da
          Umbanda que regem a natureza, os caminhos e a vida.
        </p>
        <p className="text-sm">
          Cada Orixá tem sua <strong>saudação</strong>, <strong>dia</strong>,{" "}
          <strong>cores</strong>, <strong>oferendas</strong> e{" "}
          <strong>origem</strong>. Aqui você encontra tudo organizado pra
          estudar e se conectar.
        </p>
        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="text-muted-foreground">
            🌿 <strong>Lembrete:</strong> os Orixás são <strong>universais</strong>{" "}
            — a mesma energia cultuada em todo o Brasil e no mundo. O que muda de
            casa pra casa são os <strong>costumes, saudações e oferendas</strong>{" "}
            específicos. Aqui mostramos como o nosso terreiro faz.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          💡 Esta seção só aparece se a administração do terreiro habilitar.
        </p>
      </div>
    ),
  },
  {
    id: "pontos",
    titulo: "Pontos Cantados",
    emoji: "🎵",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          O repertório de pontos cantados do terreiro, com{" "}
          <strong>letra</strong> e <strong>áudio</strong> (quando disponível).
        </p>
        <p className="text-sm">
          Ótimo pra <strong>estudar em casa</strong>, lembrar dos pontos das
          giras e manter a tradição viva.
        </p>
      </div>
    ),
  },
  {
    id: "perfil",
    titulo: "Meu Perfil",
    emoji: "👤",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Onde você atualiza seus dados: nome, telefone, endereço, e-mail.
        </p>
        <p className="text-sm">
          Também vê sua situação de <strong>consentimento LGPD</strong> — quais
          dados você autorizou o terreiro a guardar.
        </p>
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
  {
    id: "instalar",
    titulo: "Instalar no celular (opcional)",
    emoji: "📲",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          O app funciona direto no navegador — não precisa baixar na loja. Mas
          se quiser mais praticidade, pode instalar na tela inicial do celular.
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
          Depois de instalar, o ícone da velinha 🕯️ aparece na tela inicial do
          celular — e você abre com um toque.
        </p>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>💡 Dica:</strong> este passo é <strong>opcional</strong>. Você
          pode usar o app normalmente pelo navegador, sem instalar.
        </div>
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