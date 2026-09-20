import Link from "next/link"
import { ShieldCheck, Lock, Eye, Trash2, UserCheck } from "lucide-react"

export const metadata = {
  title: "LGPD · Central de Ajuda",
}

export default function AjudaLgpdPage() {
  return (
    <article className="prose prose-amber max-w-none">
      <div className="not-prose mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          Privacidade e LGPD
        </div>
        <h1 className="text-3xl font-bold text-amber-800 mt-3">
          Por que pedimos seus dados?
        </h1>
        <p className="text-muted-foreground mt-2">
          Entenda como o Terreiro Só Toyota cuida das suas informações.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-amber-800">
          🌿 O que é a LGPD?
        </h2>
        <p className="text-sm leading-relaxed">
          A <strong>Lei Geral de Proteção de Dados (LGPD)</strong> é uma lei
          brasileira que garante a você o direito de saber <strong>quais dados
          seus estão sendo coletados</strong>, <strong>para quê</strong>, e de{" "}
          <strong>pedir a exclusão</strong> deles quando quiser.
        </p>
        <p className="text-sm leading-relaxed">
          É uma forma de proteger sua privacidade e garantir que ninguém use suas
          informações sem sua autorização.
        </p>
      </section>

      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold text-amber-800">
          📋 Que dados pedimos e por quê?
        </h2>
        <div className="rounded-lg border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-amber-50">
              <tr>
                <th className="text-left p-3 font-medium text-amber-900">
                  Dado
                </th>
                <th className="text-left p-3 font-medium text-amber-900">
                  Para que serve
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr>
                <td className="p-3 font-medium">Nome</td>
                <td className="p-3 text-muted-foreground">
                  Identificar você nas giras e atendimentos
                </td>
              </tr>
              <tr>
                <td className="p-3 font-medium">E-mail</td>
                <td className="p-3 text-muted-foreground">
                  Login, recuperação de senha e avisos importantes
                </td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Telefone</td>
                <td className="p-3 text-muted-foreground">
                  Contato em caso de mudança de gira ou emergência
                </td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Data de nascimento</td>
                <td className="p-3 text-muted-foreground">
                  Marcar prioridade para 60+ (conforme Estatuto do Idoso)
                </td>
              </tr>
              <tr>
                <td className="p-3 font-medium">Endereço (opcional)</td>
                <td className="p-3 text-muted-foreground">
                  Apenas se você quiser — ajuda em eventual visita
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold text-amber-800">
          🔒 Como protegemos seus dados
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border bg-card p-4">
            <Lock className="h-5 w-5 text-amber-700 mb-2" />
            <h3 className="font-semibold text-sm">Senha criptografada</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Ninguém — nem o administrador do terreiro — consegue ver sua senha.
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <Eye className="h-5 w-5 text-amber-700 mb-2" />
            <h3 className="font-semibold text-sm">Servidor no Brasil</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Seus dados ficam em servidores em São Paulo, seguindo a LGPD.
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <UserCheck className="h-5 w-5 text-amber-700 mb-2" />
            <h3 className="font-semibold text-sm">Só você vê seus dados</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Cada pessoa só acessa o próprio histórico. Nem outros consulentes
              veem suas informações.
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <Trash2 className="h-5 w-5 text-amber-700 mb-2" />
            <h3 className="font-semibold text-sm">Direito à exclusão</h3>
            <p className="text-xs text-muted-foreground mt-1">
              A qualquer momento você pode pedir pra apagar seus dados.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold text-amber-800">
          ✅ Os 3 níveis de consentimento
        </h2>
        <p className="text-sm leading-relaxed">
          Ao se cadastrar, você escolhe como quer que seus dados sejam usados.
          Existem 3 opções:
        </p>
        <div className="space-y-3">
          <div className="rounded-lg border-l-4 border-green-500 bg-green-50 p-4">
            <h3 className="font-semibold text-green-900 text-sm">
              🟢 Consentimento Completo
            </h3>
            <p className="text-sm text-green-800 mt-1">
              Você autoriza o uso total dos seus dados para as atividades do
              terreiro. Recomendado para a maioria.
            </p>
          </div>
          <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 p-4">
            <h3 className="font-semibold text-amber-900 text-sm">
              🟡 Consentimento Parcial
            </h3>
            <p className="text-sm text-amber-800 mt-1">
              Você autoriza um uso limitado. O terreiro consegue manter seu
              cadastro, mas com restrições.
            </p>
          </div>
          <div className="rounded-lg border-l-4 border-red-500 bg-red-50 p-4">
            <h3 className="font-semibold text-red-900 text-sm">
              🔴 Consentimento Negado
            </h3>
            <p className="text-sm text-red-800 mt-1">
              Você não autoriza o uso dos seus dados.{" "}
              <strong>
                Consequência: o terreiro não poderá registrar seus atendimentos.
              </strong>{" "}
              Isso significa que você não poderá consultar seu histórico depois.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold text-amber-800">
          🤔 Perguntas frequentes
        </h2>

        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-sm">
              Preciso autorizar meus dados?
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Sim, para usar o app é necessário ao menos consentimento{" "}
              <strong>parcial</strong>. Sem autorização, o sistema não consegue
              registrar seus atendimentos — e você não poderá acompanhar seu
              histórico.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm">
              O terreiro vai compartilhar meus dados com alguém?
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              <strong>Nunca.</strong> Seus dados são usados exclusivamente para
              as atividades do Terreiro Só Toyota. Não vendemos, não
              compartilhamos com terceiros.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm">
              Posso mudar meu consentimento depois?
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Sim. Vá em <strong>Meu Perfil</strong> dentro do app e atualize a
              qualquer momento.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm">
              Como peço para apagar meus dados?
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Fale diretamente com a administração do terreiro. Todos os seus
              dados serão removidos do sistema.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm">
              Por que o sistema bloqueia atendimento se eu negar?
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Porque o registro de um atendimento inclui seus dados (nome,
              entidade, observações). Se você não autorizou o uso, o terreiro não
              pode gravar essas informações.
            </p>
          </div>
        </div>
      </section>

      <div className="not-prose mt-10 rounded-lg bg-amber-100/60 border border-amber-200 p-5 text-sm">
        <p className="font-medium text-amber-900 mb-1">
          Ainda com dúvidas?
        </p>
        <p className="text-amber-800">
          Fale com a administração do terreiro. Estamos aqui para ajudar. 🙏
        </p>
      </div>

      <div className="not-prose mt-6 flex gap-3">
        <Link
          href="/ajuda"
          className="text-sm text-amber-700 underline underline-offset-4"
        >
          ← Voltar para a Central de Ajuda
        </Link>
      </div>
    </article>
  )
}