"use client"

import { useState } from "react"
import Link from "next/link"
import { Users, ChevronDown, Info } from "lucide-react"
import { cn } from "@/lib/utils"

type Secao = {
  id: string
  titulo: string
  emoji: string
  conteudo: React.ReactNode
}

const secoes: Secao[] = [
  {
    id: "o-que-e",
    titulo: "O que é este app (e o seu papel nele)",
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
          Como cambone, seu papel no app é <strong>registrar os atendimentos
          que acontecem durante a gira</strong> — pra que fiquem salvos e o
          consulente possa consultar depois, se esquecer ou tiver dúvidas.
        </p>

        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="font-medium text-foreground mb-2">
            🎯 O que você faz no app:
          </p>
          <ul className="text-sm space-y-1.5 list-disc pl-5 text-muted-foreground">
            <li>
              <strong>Antes da gira:</strong> confere sua escala
            </li>
            <li>
              <strong>Durante a gira:</strong> registra o que a entidade falou
              e as recomendações
            </li>
            <li>
              <strong>Depois:</strong> pode editar se errou algo (só os
              atendimentos que você mesmo registrou)
            </li>
          </ul>
        </div>

        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>✨ Por que isso importa:</strong> o consulente pode esquecer
          detalhes do que foi dito, ou ficar na dúvida dias depois. O que você
          registra fica salvo no histórico dele pra sempre.
        </div>
      </div>
    ),
  },
  {
    id: "escala",
    titulo: "Antes da gira — conferir a escala",
    emoji: "📋",
    conteudo: (
      <div className="space-y-3">
        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>Entre no app com seu e-mail e senha</li>
          <li>
            Acesse <strong>Giras</strong> no menu
          </li>
          <li>Encontre a gira do dia</li>
          <li>
            Abra a aba <strong>"Escala"</strong>
          </li>
          <li>
            Confira:
            <ul className="list-disc pl-5 mt-1">
              <li>Se seu nome está na lista</li>
              <li>
                Qual <strong>linha</strong> você vai trabalhar
              </li>
              <li>Com quem está escalado</li>
            </ul>
          </li>
        </ol>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>💡 Dica:</strong> se seu nome <strong>não estiver</strong> na
          escala e você for trabalhar, avise o administrador antes da gira.
        </div>
      </div>
    ),
  },
  {
    id: "registrar",
    titulo: "Durante a gira — registrar atendimento",
    emoji: "📝",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Isso é o <strong>mais importante do seu trabalho no app</strong>.
          Enquanto o atendimento acontece, você registra no celular.
        </p>

        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>
            No app, vá em <strong>Giras</strong>
          </li>
          <li>Abra a gira em andamento</li>
          <li>
            Clique na aba <strong>"Atendimentos"</strong>
          </li>
          <li>
            Clique em <strong>"Novo atendimento"</strong>
          </li>
          <li>
            Preencha:
            <ul className="list-disc pl-5 mt-1">
              <li>
                <strong>Consulente:</strong> quem foi atendido
              </li>
              <li>
                <strong>Médium:</strong> quem incorporou
              </li>
              <li>
                <strong>Entidade:</strong> já vem pré-selecionada pela linha
              </li>
              <li>
                <strong>Cambone:</strong> você mesmo (já preenchido)
              </li>
              <li>
                <strong>O que a entidade falou:</strong> texto do atendimento
              </li>
              <li>
                <strong>Recomendações:</strong> o que o consulente deve fazer
                (vela, reza, etc)
              </li>
              <li>
                <strong>Tags:</strong> saúde, trabalho, amor... (opcional)
              </li>
            </ul>
          </li>
          <li>Salvar</li>
        </ol>

        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>💡 Auto-seleção:</strong> se você está escalado para a linha
          de Caboclos, o sistema já pré-seleciona a entidade correspondente.
          Você só confirma.
        </div>

        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="text-muted-foreground">
            🎤 <strong>Dica prática:</strong> no celular, use o{" "}
            <strong>microfone do teclado</strong> pra digitar por voz. É bem
            mais rápido do que digitar letra por letra.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "editar",
    titulo: "Errou algo? Pode editar",
    emoji: "✏️",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Se você registrou algo errado (nome trocado, entidade errada,
          esqueceu de anotar algo), pode editar:
        </p>

        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>Abra o atendimento na aba "Atendimentos"</li>
          <li>
            Clique no ícone <strong>✏️ Editar</strong> no canto do card
          </li>
          <li>Corrija o que precisar</li>
          <li>
            Clique em <strong>"Salvar alterações"</strong>
          </li>
        </ol>

        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="font-medium mb-1">🔒 Você só edita:</p>
          <ul className="text-sm space-y-1 list-disc pl-5 text-muted-foreground">
            <li>
              ✅ <strong>Atendimentos que você registrou</strong>
            </li>
            <li>
              ❌ Atendimentos de outros cambones
            </li>
          </ul>
          <p className="text-xs text-muted-foreground mt-2">
            (Administradores podem editar qualquer um)
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "bloqueio",
    titulo: "Se o sistema bloquear",
    emoji: "🚫",
    conteudo: (
      <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-3 text-sm">
        <strong>Consentimento LGPD negado</strong>
        <p className="mt-2">
          Se o consulente marcou "não autorizo" no cadastro, o sistema{" "}
          <strong>não deixa</strong> registrar o atendimento. Isso é uma
          proteção — a lei não permite guardar dados de quem não autorizou.
        </p>
        <p className="mt-2 font-medium">Nesse caso:</p>
        <ul className="list-disc pl-5 mt-1">
          <li>
            Avise o consulente que ele pode <strong>atualizar em "Meu Perfil"</strong>
          </li>
          <li>
            Ou registre <strong>só depois</strong>, quando ele autorizar
          </li>
          <li>
            Se for urgente, avise o <strong>administrador</strong> — ele pode
            ajustar o consentimento na hora
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: "dicas",
    titulo: "Dicas práticas",
    emoji: "✨",
    conteudo: (
      <ul className="text-sm space-y-2 list-disc pl-5">
        <li>
          📱 <strong>Instale o app no celular</strong> — abre mais rápido (veja
          no final deste manual)
        </li>
        <li>
          🔋 <strong>Chegue com bateria</strong> — você vai usar o celular a
          gira toda
        </li>
        <li>
          📶 <strong>Se não tiver Wi-Fi</strong>, use dados móveis — o app
          consome pouco
        </li>
        <li>
          ✍️ <strong>Se preferir</strong>, anote no papel durante a gira e
          lance no app depois
        </li>
        <li>
          🤝 <strong>Combine com os outros cambones</strong> — cada um lança o
          seu, sem duplicar
        </li>
        <li>
          🎤 <strong>Use o ditado por voz</strong> do teclado — bem mais rápido
          que digitar
        </li>
      </ul>
    ),
  },
  {
    id: "faq",
    titulo: "Perguntas frequentes",
    emoji: "❓",
    conteudo: (
      <div className="space-y-4 text-sm">
        <div>
          <p className="font-semibold">Preciso registrar todos os atendimentos?</p>
          <p className="text-muted-foreground mt-0.5">
            Sim, todos os que você acompanhou. Isso garante que nenhum
            consulente fique sem histórico.
          </p>
        </div>
        <div>
          <p className="font-semibold">
            O consulente vê o que eu escrevi na hora?
          </p>
          <p className="text-muted-foreground mt-0.5">
            Não. Ele vê depois, quando acessar o app na área "Meus
            Atendimentos". É privado — só ele e o terreiro veem.
          </p>
        </div>
        <div>
          <p className="font-semibold">Esqueci de registrar um</p>
          <p className="text-muted-foreground mt-0.5">
            Registra depois, enquanto a gira não estiver marcada como
            "Realizada". Se já foi fechada, avise o admin.
          </p>
        </div>
        <div>
          <p className="font-semibold">Registrei nome errado. Como corrijo?</p>
          <p className="text-muted-foreground mt-0.5">
            Abra o atendimento na aba "Atendimentos" e clique no ícone ✏️
            Editar. Só você e o admin podem editar os seus.
          </p>
        </div>
        <div>
          <p className="font-semibold">Não consigo entrar no app</p>
          <p className="text-muted-foreground mt-0.5">
            Use "Esqueci minha senha" ou peça ao admin para resetar a sua.
          </p>
        </div>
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
          O app funciona direto no navegador — não precisa baixar. Mas como
          você vai usar bastante durante as giras, vale instalar pra abrir mais
          rápido:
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
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>💡 Dica:</strong> este passo é <strong>opcional</strong>. Você
          pode usar pelo navegador normalmente.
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

export default function AjudaCambonePage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          <Users className="h-3.5 w-3.5" />
          Manual do Cambone
        </div>
        <h1 className="text-3xl font-bold text-amber-800 mt-3">
          Axé, cambone! 🙏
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

      <div className="rounded-lg bg-amber-100/60 border border-amber-200 p-5 text-center text-sm">
        <p className="font-semibold text-amber-900">
          Laroyê! Que sua gira seja de muito axé. 🙏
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