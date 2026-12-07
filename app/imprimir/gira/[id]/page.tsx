import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { BotaoImprimir } from "@/components/imprimir/botao-imprimir"
import { um } from "@/lib/supabase/normalizar"
import "./imprimir.css"

type Params = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ modo?: string }>
}

export async function generateMetadata({ params }: Params) {
  const { id } = await params
  const supabase = await createClient()
  const { data: gira } = await supabase
    .from("giras")
    .select("titulo")
    .eq("id", id)
    .maybeSingle()

  return {
    title: gira ? `Lista de Reservas — ${gira.titulo}` : "Lista de Reservas",
  }
}

export default async function ImprimirGiraPage({ params, searchParams }: Params) {
  const { id } = await params
  const { modo: modoParam } = await searchParams
  const modo = modoParam === "todos" ? "todos" : "prioritarios"

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: terreiroId } = await supabase.rpc("auth_terreiro_id")
  if (!terreiroId) redirect("/dashboard")

  const { data: ehMembro } = await supabase.rpc("is_membro", { t: terreiroId })
  if (!ehMembro) redirect("/dashboard")

  const { data: gira } = await supabase
    .from("giras")
    .select(
      "id, titulo, data, hora_inicio, hora_fim, local, tipo, status, capacidade_atendimentos, orixas:orixa_id (nome)"
    )
    .eq("id", id)
    .maybeSingle()

  if (!gira) notFound()

  const { data: reservas } = await supabase
    .from("reservas")
    .select(
      `
      id, numero, horario, status, observacoes,
      consulentes:consulente_id (id, nome, telefone, prioridade, motivo_prioridade)
    `
    )
    .eq("gira_id", id)
    .neq("status", "cancelada")
    .order("numero", { ascending: true })

  type ReservaRaw = {
    id: string
    numero: number | null
    horario: string | null
    status: string
    observacoes: string | null
    consulentes:
      | {
          id: string
          nome: string
          telefone: string | null
          prioridade: boolean
          motivo_prioridade: string | null
        }
      | {
          id: string
          nome: string
          telefone: string | null
          prioridade: boolean
          motivo_prioridade: string | null
        }[]
      | null
  }

  const lista = ((reservas ?? []) as unknown as ReservaRaw[]).map((r) => {
    const c = um<{
      id: string
      nome: string
      telefone: string | null
      prioridade: boolean
      motivo_prioridade: string | null
    }>(r.consulentes)

    return {
      numero: r.numero,
      nome: c?.nome ?? "—",
      telefone: c?.telefone ?? null,
      prioridade: c?.prioridade ?? false,
      motivo: c?.motivo_prioridade ?? null,
      horario: r.horario,
      status: r.status,
    }
  })

  const prioritarios = lista.filter((r) => r.prioridade)
  const demais = lista.filter((r) => !r.prioridade)

  const totalReservas = lista.length
  const totalPrioritarios = prioritarios.length

  const orixa = um<{ nome: string }>(gira.orixas)
  const orixaNome = orixa?.nome

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-")
    const meses = [
      "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
      "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
    ]
    return `${dia} de ${meses[parseInt(mes) - 1]} de ${ano}`
  }

  function formatarMotivo(motivo: string | null) {
    if (!motivo) return "Prioritário"
    const map: Record<string, string> = {
      idoso: "Idoso",
      gestante: "Gestante",
      pcd: "PCD",
      outro: "Prioritário",
    }
    return map[motivo] ?? "Prioritário"
  }

  const agora = new Date().toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <div className="imprimir-wrapper">
      <div className="imprimir-barra-acoes">
        <a href={`/giras/${id}`} className="imprimir-btn imprimir-btn-outline">
          ← Voltar
        </a>
        <BotaoImprimir />
      </div>

      <div className="imprimir-folha">
        <div className="imprimir-cabecalho">
          <h1>🕯️ Terreiro Só Toyota</h1>
          <h2>{gira.titulo}</h2>
          <div className="info">
            <span>
              <strong>Data:</strong> {formatarData(gira.data)}
            </span>
            <span>
              <strong>Horário:</strong> {gira.hora_inicio.substring(0, 5)}
              {gira.hora_fim ? ` - ${gira.hora_fim.substring(0, 5)}` : ""}
            </span>
            {gira.local && (
              <span>
                <strong>Local:</strong> {gira.local}
              </span>
            )}
            {orixaNome && (
              <span>
                <strong>Homenagem:</strong> {orixaNome}
              </span>
            )}
          </div>
        </div>

        <div className="imprimir-totais">
          <span>
            Total: <strong>{totalReservas}</strong>{" "}
            {totalReservas === 1 ? "reserva" : "reservas"}
          </span>
          {totalPrioritarios > 0 && (
            <span>
              Prioritários: <strong>{totalPrioritarios}</strong>
            </span>
          )}
          {gira.capacidade_atendimentos && (
            <span>
              Capacidade: <strong>{gira.capacidade_atendimentos}</strong>
            </span>
          )}
        </div>

        {totalReservas === 0 ? (
          <p className="imprimir-vazio">Nenhuma reserva para esta gira.</p>
        ) : modo === "todos" ? (
          <>
            <div className="imprimir-secao-titulo imprimir-secao-demais">
              <span>Lista completa</span>
              <span className="contador">
                {totalReservas} {totalReservas === 1 ? "pessoa" : "pessoas"}
              </span>
            </div>
            <table className="imprimir-tabela">
              <thead>
                <tr>
                  <th style={{ width: "50px" }}>Nº</th>
                  <th>Nome</th>
                  <th style={{ width: "140px" }}>Telefone</th>
                  <th style={{ width: "40px" }}>✓</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((r, i) => (
                  <tr key={i}>
                    <td className="num">
                      {r.numero?.toString().padStart(3, "0") ?? "—"}
                    </td>
                    <td className="nome">
                      {r.nome}
                      {r.prioridade && (
                        <span className="imprimir-tag-motivo">
                          ⭐ {formatarMotivo(r.motivo)}
                        </span>
                      )}
                    </td>
                    <td>{r.telefone ?? "—"}</td>
                    <td className="check">
                      <span className="imprimir-checkbox" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <>
            {prioritarios.length > 0 && (
              <>
                <div className="imprimir-secao-titulo imprimir-secao-prioritarios">
                  <span>⭐ Prioritários</span>
                  <span className="contador">
                    {prioritarios.length}{" "}
                    {prioritarios.length === 1 ? "pessoa" : "pessoas"}
                  </span>
                </div>
                <table className="imprimir-tabela">
                  <thead>
                    <tr>
                      <th style={{ width: "50px" }}>Nº</th>
                      <th>Nome</th>
                      <th style={{ width: "140px" }}>Telefone</th>
                      <th style={{ width: "40px" }}>✓</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prioritarios.map((r, i) => (
                      <tr key={`p-${i}`}>
                        <td className="num">
                          {r.numero?.toString().padStart(3, "0") ?? "—"}
                        </td>
                        <td className="nome">
                          {r.nome}
                          <span className="imprimir-tag-motivo">
                            {formatarMotivo(r.motivo)}
                          </span>
                        </td>
                        <td>{r.telefone ?? "—"}</td>
                        <td className="check">
                          <span className="imprimir-checkbox" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {demais.length > 0 && (
              <>
                <div className="imprimir-secao-titulo imprimir-secao-demais">
                  <span>Demais consulentes</span>
                  <span className="contador">
                    {demais.length}{" "}
                    {demais.length === 1 ? "pessoa" : "pessoas"}
                  </span>
                </div>
                <table className="imprimir-tabela">
                  <thead>
                    <tr>
                      <th style={{ width: "50px" }}>Nº</th>
                      <th>Nome</th>
                      <th style={{ width: "140px" }}>Telefone</th>
                      <th style={{ width: "40px" }}>✓</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demais.map((r, i) => (
                      <tr key={`d-${i}`}>
                        <td className="num">
                          {r.numero?.toString().padStart(3, "0") ?? "—"}
                        </td>
                        <td className="nome">{r.nome}</td>
                        <td>{r.telefone ?? "—"}</td>
                        <td className="check">
                          <span className="imprimir-checkbox" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </>
        )}

        <div className="imprimir-rodape">
          <span>Impresso em: {agora}</span>
          <span>App Terreiro · app.sostoyota.com.br</span>
        </div>
      </div>
    </div>
  )
}