import { parseISO, subDays } from 'date-fns'
import { hoje, paraIso } from './datas'
import type { Lancamento, Tipo } from './db'

export interface Filtro {
  tipo: Tipo | 'todos'
  /** Ausente para todas as categorias. */
  categoriaId?: number
}

export const SEM_FILTRO: Filtro = { tipo: 'todos' }

const diaEMes = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })
const diaMesEAno = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

export function estaFiltrando({ tipo, categoriaId }: Filtro): boolean {
  return tipo !== 'todos' || categoriaId !== undefined
}

export function filtrarLancamentos(lancamentos: Lancamento[], { tipo, categoriaId }: Filtro): Lancamento[] {
  return lancamentos.filter(
    (lancamento) =>
      (tipo === 'todos' || lancamento.tipo === tipo) &&
      (categoriaId === undefined || lancamento.categoriaId === categoriaId),
  )
}

/** Junta os lançamentos de cada dia, mantendo a ordem em que chegam. */
export function agruparPorDia(lancamentos: Lancamento[]): [data: string, doDia: Lancamento[]][] {
  const dias = new Map<string, Lancamento[]>()
  for (const lancamento of lancamentos) {
    const doDia = dias.get(lancamento.data)
    if (doDia) doDia.push(lancamento)
    else dias.set(lancamento.data, [lancamento])
  }
  return [...dias]
}

/** "Hoje", "Ontem" ou "20 de dezembro", com o ano quando não é o atual. */
export function rotuloDoDia(data: string, referencia = hoje()): string {
  if (data === referencia) return 'Hoje'
  if (data === paraIso(subDays(parseISO(referencia), 1))) return 'Ontem'

  const formato = data.slice(0, 4) === referencia.slice(0, 4) ? diaEMes : diaMesEAno
  return formato.format(parseISO(data))
}
