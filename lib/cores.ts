export const CORES_CONHECIDAS: Record<string, string> = {
  branco: "#FFFFFF",
  preto: "#000000",
  vermelho: "#DC2626",
  azul: "#2563EB",
  "azul claro": "#60A5FA",
  "azul escuro": "#1E3A8A",
  verde: "#16A34A",
  "verde claro": "#4ADE80",
  "verde escuro": "#166534",
  amarelo: "#FACC15",
  "amarelo ouro": "#EAB308",
  dourado: "#D4AF37",
  laranja: "#F97316",
  rosa: "#EC4899",
  "rosa claro": "#F9A8D4",
  roxo: "#9333EA",
  violeta: "#7C3AED",
  lilás: "#C4B5FD",
  marrom: "#78350F",
  bege: "#D4C5A9",
  cinza: "#6B7280",
  prata: "#C0C0C0",
  cristal: "#E0F2FE",
  vinho: "#7F1D1D",
  salmão: "#FA8072",
  turquesa: "#14B8A6",
  coral: "#FF7F50",
}

export function corParaHex(cor: string): string | null {
  const normalizada = cor.toLowerCase().trim()
  if (CORES_CONHECIDAS[normalizada]) return CORES_CONHECIDAS[normalizada]
  if (/^#([0-9A-F]{3}){1,2}$/i.test(cor)) return cor
  return null
}

export function isCorClara(hex: string): boolean {
  const h = hex.replace("#", "")
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminancia > 0.6
}

export function estiloCor(cor: string) {
  const hex = corParaHex(cor)
  const clara = hex ? isCorClara(hex) : false
  return {
    backgroundColor: hex ?? "#f3f4f6",
    borderColor: hex ? (clara ? "#d1d5db" : hex) : "#d1d5db",
    color: hex ? (clara ? "#111827" : "#FFFFFF") : "#111827",
  }
}