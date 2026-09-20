/**
 * O Supabase JS sempre retorna relações como array, mesmo quando é 1:1.
 * Este helper extrai o primeiro elemento (ou null) pra compatibilizar
 * com a tipagem dos componentes, que esperam objeto único.
 *
 * Uso:
 *   const orixa = um(gira.orixas)   // Orixa | null
 */
export function um<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null
  if (Array.isArray(v)) return (v[0] as T) ?? null
  return v as T
}

/**
 * Normaliza uma lista (garante que é sempre array).
 */
export function lista<T>(v: T | T[] | null | undefined): T[] {
  if (v == null) return []
  if (Array.isArray(v)) return v
  return [v]
}