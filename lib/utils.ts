export { cn } from "cn"
export function formatarData(data: string | null | undefined) {
  if (!data) return "—"
  const [ano, mes, dia] = data.split("-")
  const meses = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
    "Jul", "Ago", "Set", "Out", "Nov", "Dez",
  ]
  return `${dia}/${meses[parseInt(mes) - 1]}/${ano}`
}
