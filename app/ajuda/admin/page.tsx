"use client"

import { useState } from "react"
import Link from "next/link"
import { BookOpen, ChevronDown, Info } from "lucide-react"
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
            Este app <strong>NÃO é atendimento online</strong>. Os atendimentos
            acontecem <strong>presencialmente, no terreiro, no dia da gira</strong>.
          </p>
        </div>

        <p className="text-sm">
          O app é a <strong>ferramenta de organização do terreiro</strong>. Ele
          serve para:
        </p>

        <ul className="text-sm space-y-2 list-disc pl-5">
          <li><strong>Divulgar giras</strong> pra comunidade</li>
          <li><strong>Permitir que consulentes reservem</strong> a senha antecipadamente</li>
          <li><strong>Gerenciar a fila de atendimento</strong> no dia da gira</li>
          <li><strong>Organizar a escala</strong> (cambones, ogãs, apoios)</li>
          <li><strong>Registrar os atendimentos</strong> que aconteceram durante a gira</li>
          <li><strong>Guardar o histórico</strong> de cada consulente</li>
          <li><strong>Comunicar avisos</strong> importantes</li>
        </ul>

        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>🎯 Propósito principal:</strong> o app é o{" "}
          <strong>caderno do terreiro</strong>, organizado e digital. A gira
          continua acontecendo no chão do terreiro, com a corrente reunida. O
          app só ajuda antes, durante e depois.
        </div>
      </div>
    ),
  },
  {
    id: "configuracoes",
    titulo: "Configurações do Terreiro (Nome, Endereço e Logo)",
    emoji: "⚙️",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Na tela de <strong>Configurações</strong>, você pode alterar a identidade do seu terreiro:
        </p>
        <ul className="text-sm space-y-1 list-disc pl-5">
          <li><strong>Nome do Terreiro:</strong> Aparece na sidebar, na TV e no rodapé.</li>
          <li><strong>Endereço:</strong> Usado para abrir o Google Maps quando o consulente clicar no local da gira.</li>
          <li><strong>Logo:</strong> A imagem que aparece no topo do app e na TV.</li>
        </ul>
        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>💡 Dica:</strong> Use um nome curto (ex: "Terreiro Só Toyota") para caber bem na sidebar. Se for muito longo, ele quebra em 2 linhas.
        </div>
      </div>
    ),
  },
  {
    id: "tipos-gira",
    titulo: "Tipos de Gira (Personalização)",
    emoji: "🏷️",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Antes de criar uma gira, você pode cadastrar os <strong>tipos de gira</strong> que o terreiro trabalha. Isso ajuda a organizar e definir para quem a gira é destinada.
        </p>

        <div className="rounded-lg border bg-background p-3 text-sm space-y-2">
          <p className="font-medium text-foreground">📌 Como cadastrar:</p>
          <ol className="text-sm space-y-1 list-decimal pl-5 text-muted-foreground">
            <li>Acesse <strong>Tipos de Gira</strong> no menu lateral.</li>
            <li>Clique em <strong>"Novo Tipo"</strong>.</li>
            <li>Dê um nome (ex: "Gira de Cura", "Festa de Ogum", "Desenvolvimento").</li>
            <li>Escreva uma breve descrição do que acontece nesse tipo de gira.</li>
            <li>Marque quem participa: <strong>Consulentes</strong> e/ou <strong>Membros da Corrente</strong>.</li>
            <li>Salve.</li>
          </ol>
        </div>

        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>💡 Vantagem:</strong> Quando você for criar uma gira, o tipo já estará lá para ser selecionado. Isso evita erros de digitação e padroniza a agenda do terreiro.
        </div>

        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>Exemplos de tipos que você pode criar:</strong> Gira de Atendimento, Gira de Cura, Gira de Desenvolvimento, Gira Festiva, Gira de Descarrego, etc.
        </div>
      </div>
    ),
  },
  {
    id: "gira",
    titulo: "Criar uma nova gira",
    emoji: "📅",
    conteudo: (
      <ol className="text-sm space-y-1.5 list-decimal pl-5">
        <li>Acesse <strong>Giras</strong> no menu lateral</li>
        <li>Clique em <strong>"Nova gira"</strong></li>
        <li>Preencha: data, hora, local, orixá homenageado, descrição</li>
        <li>Selecione o <strong>Tipo de Gira</strong> (que você já cadastrou)</li>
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
          <strong>💡 Dica:</strong> defina a escala <strong>antes</strong> de abrir a gira para reservas. Associe cada cambone ao médium que ele vai acompanhar.
        </div>
      </div>
    ),
  },
  {
    id: "reservas",
    titulo: "Reservas e Lista de Presença",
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
        <div className="rounded-lg border bg-background p-3 text-sm">
          <p className="text-muted-foreground">
            🖨️ <strong>Imprimir lista:</strong> dentro da gira, clique em <strong>Imprimir</strong>.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "fila",
    titulo: "Fila de Atendimento em Tempo Real",
    emoji: "🎟️",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          Esta é a tela onde o Porteiro gerencia as senhas no dia da gira. Acesse pelo botão <strong>"Iniciar Fila"</strong> na tela de detalhes da gira.
        </p>
        
        <div className="rounded-lg border bg-background p-3 text-sm space-y-2">
          <p className="font-medium text-foreground">📌 Como funciona:</p>
          <ul className="text-sm space-y-1 list-disc pl-5 text-muted-foreground">
            <li><strong>Porta / Saguão:</strong> O Porteiro chama 1, 3 ou 5 pessoas para a entrada.</li>
            <li><strong>Encaminhar:</strong> O Porteiro escolhe qual médium vai atender aquela pessoa.</li>
            <li><strong>Salão (Médiuns):</strong> Mostra todos os médiuns, quem está "Livre" ou "Atendendo".</li>
          </ul>
        </div>

        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>⚠️ Muito importante:</strong> O atendimento segue a <strong>ordem da senha</strong>, e não um horário marcado. Avise os consulentes para chegarem cedo, pois a senha 020 pode ser chamada às 20:00 ou às 21:30, dependendo da fila andar.
        </div>

        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>💡 Dica:</strong> Use a TV na parede (veja o tópico abaixo) para que os consulentes vejam as senhas chamadas.
        </div>
      </div>
    ),
  },
  {
    id: "tv",
    titulo: "Painel da TV (Senhas Chamadas)",
    emoji: "📺",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          O Painel da TV é uma tela pública que fica na porta ou no salão do terreiro. Ela mostra as senhas que o Porteiro chamou no Saguão, em letras gigantes.
        </p>

        <div className="rounded-lg border bg-background p-3 text-sm space-y-2">
          <p className="font-medium text-foreground">📌 Como funciona:</p>
          <ol className="text-sm space-y-1 list-decimal pl-5 text-muted-foreground">
            <li>Abra o navegador da TV e acesse: <strong>app.sostoyota.com.br/painel-tv</strong> (não precisa de login).</li>
            <li>A tela vai mostrar o logo e o nome do terreiro, e o "Aguarde" no centro.</li>
            <li>Quando o Porteiro clica em <strong>"Chamar 3"</strong>, as 3 senhas aparecem <strong>lado a lado</strong> na tela (uma grade com todas).</li>
            <li>Quando o Porteiro <strong>encaminha</strong> uma pessoa para um médium, a senha dela <strong>some da TV</strong> (porque ela já está no salão).</li>
          </ol>
        </div>

        <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          <strong>⚠️ Importante:</strong> A TV não precisa de interação. Deixe o navegador aberto e ela atualiza sozinha a cada 3 segundos.
        </div>
      </div>
    ),
  },
  {
    id: "cambone",
    titulo: "Tela do Cambone (Registro de Atendimento)",
    emoji: "📱",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          O Cambone do médium usa o celular dele para registrar o que a entidade falou. A tela é focada só no atendimento, sem distrações.
        </p>

        <div className="rounded-lg border bg-background p-3 text-sm space-y-2">
          <p className="font-medium text-foreground">📌 Como usar:</p>
          <ol className="text-sm space-y-1 list-decimal pl-5 text-muted-foreground">
            <li>O Cambone acessa no celular: <strong>app.sostoyota.com.br/cambone</strong></li>
            <li>O sistema já deve abrir direto no médium que ele está escalado. (Se não abrir, ele escolhe o médium na tela).</li>
            <li>Se ele precisar trocar de médium (porque o cambone faltou ou mudou de médium), ele clica em <strong>"Trocar Médium"</strong>.</li>
            <li>Quando o Porteiro encaminha alguém para ele, a tela apita e mostra os campos.</li>
            <li>O Cambone digita o texto, as orientações e clica em <strong>"Salvar e Liberar"</strong>.</li>
            <li>O médium fica "Livre" novamente na tela do Porteiro.</li>
          </ol>
        </div>

        <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-3 text-sm">
          <strong>💡 Dica:</strong> O Cambone pode usar o <strong>microfone do teclado</strong> para ditar o texto. É bem mais rápido!
        </div>
      </div>
    ),
  },
  {
    id: "atendimentos",
    titulo: "Histórico e Registro de Atendimentos",
    emoji: "🩺",
    conteudo: (
      <div className="space-y-3">
        <p className="text-sm">
          O histórico completo fica na aba <strong>"Atendimentos"</strong> da gira e no menu lateral.
        </p>
        <ul className="text-sm space-y-1 list-disc pl-5">
          <li>Consulente atendido</li>
          <li>Médium que incorporou</li>
          <li>Entidade (pré-selecionada pela linha)</li>
          <li>Cambone responsável</li>
          <li>O que a entidade falou</li>
          <li>Recomendações</li>
          <li>Tags (saúde, trabalho, amor...)</li>
        </ul>
        <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-3 text-sm">
          <strong>🚫 Bloqueio LGPD:</strong> se o consulente tem consentimento <strong>negado</strong>, o sistema <strong>não deixa</strong> registrar atendimento.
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
            <li>Criar os tipos de gira (se ainda não tiver)</li>
            <li>Criar a gira com status "Aberta"</li>
            <li>Definir a escala (e o médium de cada cambone)</li>
            <li>Divulgar o link (botão "Compartilhar")</li>
            <li>Acompanhar reservas</li>
          </ul>
        </div>
        <div>
          <strong className="text-amber-800">🔹 Durante:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5 text-muted-foreground">
            <li>Porteiro usa a tela "Iniciar Fila" para chamar senhas</li>
            <li>TV mostra as senhas chamadas na porta</li>
            <li>Cambones usam a tela "/cambone" para registrar</li>
            <li>Médiuns são liberados automaticamente ao salvar</li>
          </ul>
        </div>
        <div>
          <strong className="text-amber-800">🔹 Depois:</strong>
          <ul className="list-disc pl-5 mt-1 space-y-0.5 text-muted-foreground">
            <li>Conferir se todos os atendimentos foram lançados</li>
            <li>Corrigir o que precisar (editar atendimento)</li>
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
        <li>📢 Use avisos pra comunicar festas e mudanças importantes</li>
        <li>📺 Configure a TV antes da gira começar</li>
        <li>📱 Certifique-se de que os cambones testaram o "/cambone" antes</li>
        <li>🏷️ Cadastre os tipos de gira para organizar a agenda</li>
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
        <p className="font-medium text-amber-900 mb-1">Precisa de mais detalhes?</p>
        <p className="text-amber-800">
          Consulte a documentação completa em PDF com o dirigente do terreiro.
        </p>
      </div>

      <div className="flex gap-3">
        <Link href="/ajuda" className="text-sm text-amber-700 underline underline-offset-4">
          ← Voltar para a Central de Ajuda
        </Link>
      </div>
    </div>
  )
}