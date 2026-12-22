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

export const db = new Dexie('falcatrust') as Dexie & {
  categorias: EntityTable<Categoria, 'id'>
  lancamentos: EntityTable<Lancamento, 'id'>
  recorrencias: EntityTable<Recorrencia, 'id'>
}

db.version(1).stores({
  categorias: '++id, &nome',
  lancamentos: '++id, data, categoriaId',
  recorrencias: '++id, categoriaId',
})
