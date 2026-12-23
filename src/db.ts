import { Dexie, type EntityTable } from 'dexie'

export type Tipo = 'entrada' | 'saida'

export interface Categoria {
  id: number
  nome: string
}

export interface Lancamento {
  id: number
  tipo: Tipo
  /** Inteiro em centavos. */
  valor: number
  /** AAAA-MM-DD, sem hora nem fuso. */
  data: string
  categoriaId: number
  descricao?: string
}

export interface Recorrencia {
  id: number
  tipo: Tipo
  /** Inteiro em centavos. */
  valor: number
  categoriaId: number
  descricao?: string
  /** De 1 a 31. */
  diaDoMes: number
  /** AAAA-MM-DD, sem hora nem fuso. */
  ultimaDataGerada: string
}

/** O que o saldo informado tem além dos lançamentos do mês. O saldo em si é sempre calculado. */
export interface AjusteDoSaldo {
  /** AAAA-MM. Nos outros meses, o ajuste não vale. */
  mes: string
  /** Inteiro em centavos, que pode ser negativo. */
  valor: number
}

export const db = new Dexie('falcatrust') as Dexie & {
  categorias: EntityTable<Categoria, 'id'>
  lancamentos: EntityTable<Lancamento, 'id'>
  recorrencias: EntityTable<Recorrencia, 'id'>
  /** Vazia, ou só com o último informado. */
  ajusteDoSaldo: EntityTable<AjusteDoSaldo, 'mes'>
}

db.version(1).stores({
  categorias: '++id, &nome',
  lancamentos: '++id, data, categoriaId',
  recorrencias: '++id, categoriaId',
})

db.version(2).stores({
  ajusteDoSaldo: 'mes',
})
