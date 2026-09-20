"use client"

import { useState } from "react"
import Link from "next/link"
import { BookOpen, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

type Secao = {
  id: string
  titulo: string
  emoji: string
  conteudo: React.ReactNode
}

const secoes: Secao[] = [
  {
    id: "gira",
    titulo: "Criar uma nova gira",
    emoji: "📅",
    conteudo: (
      <ol className="text-sm space-y-1.5 list-decimal pl-5">
        <li>Acesse <strong>Giras</strong> no menu lateral</li>
        <li>Clique em <strong>"Nova gira"</strong></li>
        <li>Preencha: data, hora, local, orixá homenageado, descrição</li>
        <li>Adicione imagem de divulgação (opcional)</li>
        <li>Defina as <strong>linhas que vão trabalhar</strong></li>
        <li>Deixe o status como <strong>"Aberta"</strong> para receber reservas</li>
        <li>Salve</li>
      </ol>
    ),
  },
  {
    id: "escala",
    titulo: "Escala de gira",
    emoji: "🎯",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Dentro da gira, aba <strong>"Escala"</strong>:
        </p>
        <ul className="text-sm space-y-1 list-disc pl-5">
          <li>Adicione <strong>cambones, ogãs e apoios</strong> por linha</li>
          <li>Convide membros da corrente</li>
          <li>Remova quem não puder comparecer</li>
        </ul>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>💡 Dica:</strong> defina a escala <strong>antes</strong> de abrir
          a gira para reservas. Assim, os cambones já sabem com quem vão trabalhar.
        </div>
      </div>
    ),
  },
  {
    id: "reservas",
    titulo: "Reservas",
    emoji: "📋",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Dentro da gira, aba <strong>"Reservas"</strong>:
        </p>
        <ul className="text-sm space-y-1 list-disc pl-5">
          <li>Ver lista de todos com vaga garantida</li>
          <li>Cada reserva tem número sequencial automático (001, 002, ...)</li>
          <li>Prioritários (60+) aparecem destacados ⭐</li>
          <li>Criar reserva manual (pra quem não tem acesso ao app)</li>
          <li>Cancelar reserva se preciso</li>
        </ul>
      </div>
    ),
  },
  {
    id: "atendimentos",
    titulo: "Registrar atendimentos",
    emoji: "🩺",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Dentro da gira, aba <strong>"Atendimentos"</strong>. Cada cambone
          registra o seu:
        </p>
        <ul className="text-sm space-y-1 list-disc pl-5">
          <li>Consulente atendido</li>
          <li>Entidade (pré-selecionada pela linha)</li>
          <li>Cambone responsável</li>
          <li>Observações</li>
        </ul>
        <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-3 text-sm">
          <strong>🚫 Bloqueio LGPD:</strong> se o consulente tem consentimento{" "}
          <strong>negado</strong>, o sistema <strong>não deixa</strong> registrar
          atendimento. Oriente-o a atualizar o consentimento em "Meu Perfil".
        </div>
      </div>
    ),
  },
  {
    id: "senha",
    titulo: "Resetar senha de consulente",
    emoji: "🔑",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Quando um consulente esquece a senha e não consegue recuperar pelo
          e-mail:
        </p>
        <ol className="text-sm space-y-1 list-decimal pl-5">
          <li>Acesse <strong>Consulentes</strong> no menu</li>
          <li>Localize a pessoa na lista</li>
          <li>Clique no ícone <strong>🔑</strong> ao lado do nome</li>
          <li>Clique em <strong>"Gerar"</strong> para criar uma senha temporária</li>
          <li>Copie a senha</li>
          <li>Passe pro consulente por telefone ou WhatsApp</li>
          <li>Clique em <strong>"Resetar senha"</strong></li>
        </ol>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>⚠️ Importante:</strong> avise o consulente pra trocar a senha
          depois, em "Meu Perfil".
        </div>
      </div>
    ),
  },
  {
    id: "dia",
    titulo: "Fluxo operacional — dia da gira",
    emoji: "🔄",
    conteudo: (
      <div className="space-y-4 text-sm">
        <div>
          <strong className="text-amber-800">🔹 Antes:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5 text-muted-foreground">
            <li>Criar a gira com status "Aberta"</li>
            <li>Definir a escala</li>
            <li>Divulgar o link (botão "Compartilhar")</li>
            <li>Acompanhar reservas</li>
          </ul>
        </div>
        <div>
          <strong className="text-amber-800">🔹 Durante:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5 text-muted-foreground">
            <li>Conferir lista de reservas</li>
            <li>Cambones registram atendimentos</li>
          </ul>
        </div>
        <div>
          <strong className="text-amber-800">🔹 Depois:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5 text-muted-foreground">
            <li>Conferir se todos os atendimentos foram lançados</li>
            <li>Marcar gira como "Realizada"</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "boas",
    titulo: "Boas práticas",
    emoji: "✨",
    conteudo: (
      <ul className="text-sm space-y-1.5 list-disc pl-5">
        <li>🔒 Nunca compartilhe sua senha de admin</li>
        <li>🙏 Nunca peça senha de consulente — use sempre "Resetar senha"</li>
        <li>📅 Crie giras com pelo menos 1 semana de antecedência</li>
        <li>✅ Marque como "Realizada" logo após a gira (evita confusão)</li>
        <li>👥 Mantenha o cadastro de membros atualizado</li>
      </ul>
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

export default function AjudaAdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          <BookOpen className="h-3.5 w-3.5" />
          Manual do Administrador
        </div>
        <h1 className="text-3xl font-bold text-amber-800 mt-3">
          Gestão do Terreiro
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
          Precisa de mais detalhes?
        </p>
        <p className="text-amber-800">
          Consulte a documentação completa em PDF com o dirigente do terreiro.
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