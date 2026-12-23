const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Até R$ 999.999.999,99. */
const MAXIMO_DE_ALGARISMOS = 11

const FORMATO_REAIS = /^(?:R\$\s*)?(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/

export function formatarReais(centavos: number): string {
  return reais.format(centavos / 100)
}

/** Com sinal de menos quando a conta está no vermelho. */
export function formatarSaldo(centavos: number): string {
  return (centavos < 0 ? '−' : '') + formatarReais(Math.abs(centavos))
}

/** Converte um texto como "1.234,56" em centavos, ou null se for inválido. */
export function lerReais(texto: string): number | null {
  const partes = FORMATO_REAIS.exec(texto.trim())
  if (!partes) return null

  const [, inteiros, decimais = ''] = partes
  const centavos = Number(inteiros.replaceAll('.', '') + decimais.padEnd(2, '0'))
  return Number.isSafeInteger(centavos) ? centavos : null
}

/** Centavos de um campo preenchido da direita para a esquerda: digitar 1, 9 e 9 dá R$ 1,99. */
export function lerDigitacao(texto: string): number {
  const algarismos = texto.replace(/\D/g, '').replace(/^0+/, '')
  return Number(algarismos.slice(0, MAXIMO_DE_ALGARISMOS))
}
