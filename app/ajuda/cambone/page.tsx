"use client"

import { useState } from "react"
import Link from "next/link"
import { Users, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

type Secao = {
  id: string
  titulo: string
  emoji: string
  conteudo: React.ReactNode
}

const secoes: Secao[] = [
  {
    id: "escala",
    titulo: "Antes da gira — conferir a escala",
    emoji: "📋",
    conteudo: (
      <div className="space-y-3">
        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>Entre no app com seu e-mail e senha</li>
          <li>Acesse <strong>Giras</strong> no menu</li>
          <li>Encontre a gira do dia</li>
          <li>Abra a aba <strong>"Escala"</strong></li>
          <li>
            Confira:
            <ul className="list-disc pl-5 mt-1">
              <li>Se seu nome está na lista</li>
              <li>Qual <strong>linha</strong> você vai trabalhar</li>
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
        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>No app, vá em <strong>Giras</strong></li>
          <li>Abra a gira em andamento</li>
          <li>Clique na aba <strong>"Atendimentos"</strong></li>
          <li>Clique em <strong>"Registrar atendimento"</strong></li>
          <li>
            Preencha:
            <ul className="list-disc pl-5 mt-1">
              <li><strong>Consulente:</strong> nome de quem foi atendido</li>
              <li><strong>Entidade:</strong> já vem pré-selecionada pela sua linha</li>
              <li><strong>Cambone:</strong> você mesmo (já preenchido)</li>
              <li><strong>Observações:</strong> anotações úteis (opcional)</li>
            </ul>
          </li>
          <li>Salve</li>
        </ol>
        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>💡 Auto-seleção:</strong> se você está escalado para a linha
          de Caboclos, o sistema já pré-seleciona a entidade correspondente.
          Você só confirma.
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
          Se o consulente marcou "não autorizo" no cadastro, o sistema não
          deixa registrar o atendimento. Nesse caso:
        </p>
        <ul className="list-disc pl-5 mt-1">
          <li>Avise o consulente que ele pode atualizar em "Meu Perfil"</li>
          <li>Ou registre só depois, quando ele autorizar</li>
        </ul>
      </div>
    ),
  },
  {
    id: "dicas",
    titulo: "Dicas práticas",
    emoji: "✨",
    conteudo: (
      <ul className="text-sm space-y-1.5 list-disc pl-5">
        <li>📱 Instale o app no celular — abre mais rápido</li>
        <li>🔋 Chegue com bateria — vai usar o celular na gira</li>
        <li>📶 Se não tiver Wi-Fi, use dados móveis — o app consome pouco</li>
        <li>✍️ Se preferir, anote no papel e lance depois</li>
        <li>🤝 Combine com os outros cambones — cada um lança o seu</li>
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
          <p className="font-semibold">Esqueci de registrar um</p>
          <p className="text-muted-foreground mt-0.5">
            Registra depois, enquanto a gira não estiver marcada como
            "Realizada". Se já foi fechada, avise o admin.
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