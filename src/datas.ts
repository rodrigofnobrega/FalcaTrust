import { formatISO, parseISO } from 'date-fns'

const diaMesEAno = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

/** AAAA-MM-DD no fuso do aparelho. O `toISOString` usaria UTC e viraria o dia mais cedo no Brasil. */
export function paraIso(data: Date): string {
  return formatISO(data, { representation: 'date' })
}

export function hoje(): string {
  return paraIso(new Date())
}

/** Descreve uma data AAAA-MM-DD como "22 de dezembro de 2026", com "Hoje, " antes quando for o caso. */
export function descreverData(data: string): string {
  const texto = diaMesEAno.format(parseISO(data))
  return data === hoje() ? `Hoje, ${texto}` : texto
}
