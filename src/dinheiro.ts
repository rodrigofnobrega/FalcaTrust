const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const FORMATO_REAIS = /^(?:R\$\s*)?(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/

export function formatarReais(centavos: number): string {
  return reais.format(centavos / 100)
}

/** Converte um texto como "1.234,56" em centavos, ou null se for inválido. */
export function lerReais(texto: string): number | null {
  const partes = FORMATO_REAIS.exec(texto.trim())
  if (!partes) return null

  const [, inteiros, decimais = ''] = partes
  const centavos = Number(inteiros.replaceAll('.', '') + decimais.padEnd(2, '0'))
  return Number.isSafeInteger(centavos) ? centavos : null
}
