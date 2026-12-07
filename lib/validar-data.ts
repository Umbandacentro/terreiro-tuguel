/**
 * Valida e formata datas de nascimento em 3 campos (dia/mês/ano)
 */

export function validarDataNascimento(
  dia: string,
  mes: string,
  ano: string
): string | null {
  // 1. Preenchidos
  if (!dia || !mes || !ano) return "Preencha dia, mês e ano"

  // 2. Só números
  if (!/^\d+$/.test(dia) || !/^\d+$/.test(mes) || !/^\d+$/.test(ano)) {
    return "Use apenas números"
  }

  const d = parseInt(dia)
  const m = parseInt(mes)
  const a = parseInt(ano)
  const anoAtual = new Date().getFullYear()

  // 3. Ranges
  if (d < 1 || d > 31) return "Dia inválido (1 a 31)"
  if (m < 1 || m > 12) return "Mês inválido (1 a 12)"
  if (a < 1900 || a > anoAtual) return `Ano inválido (1900 a ${anoAtual})`

  // 4. Data real (ex: 31/02 não existe)
  const data = new Date(a, m - 1, d)
  if (
    data.getDate() !== d ||
    data.getMonth() !== m - 1 ||
    data.getFullYear() !== a
  ) {
    return "Esta data não existe (ex: 31/02)"
  }

  // 5. Não futura
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)
  if (data > hoje) return "A data não pode ser no futuro"

  // 6. Idade máxima (120 anos)
  let idade = hoje.getFullYear() - a
  const diffMes = hoje.getMonth() - (m - 1)
  if (diffMes < 0 || (diffMes === 0 && hoje.getDate() < d)) idade--

  if (idade > 120) return "Idade acima de 120 anos"
  if (idade < 0) return "Data no futuro"

  return null
}

/**
 * Junta os 3 campos no formato do banco: YYYY-MM-DD
 */
export function dataParaISO(
  dia: string,
  mes: string,
  ano: string
): string {
  const d = dia.padStart(2, "0")
  const m = mes.padStart(2, "0")
  return `${ano}-${m}-${d}`
}

/**
 * Separa uma data ISO (YYYY-MM-DD) nos 3 campos
 */
export function isoParaCampos(iso: string | null | undefined): {
  dia: string
  mes: string
  ano: string
} {
  if (!iso) return { dia: "", mes: "", ano: "" }
  const partes = iso.split("-")
  if (partes.length !== 3) return { dia: "", mes: "", ano: "" }
  return {
    dia: partes[2] ?? "",
    mes: partes[1] ?? "",
    ano: partes[0] ?? "",
  }
}