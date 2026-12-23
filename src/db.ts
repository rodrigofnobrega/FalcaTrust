import { Dexie, type EntityTable, type Transaction } from 'dexie'
import { separarPorTipo } from './separacao'

export type Tipo = 'entrada' | 'saida'

export interface Categoria {
  id: number
  tipo: Tipo
  /** Único entre as do mesmo tipo. */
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

db.version(3)
  .stores({
    // Ninguém busca só por `nome`. Sem ele aqui, uma aba aberta na versão 2 o criaria de novo, e único.
    categorias: '++id, &[tipo+nome], nome',
  })
  .upgrade(separarNaTransacao)

/**
 * Refaz a separação por tipo no que uma aba aberta na versão 2 gravou depois da atualização:
 * categorias sem tipo e registros ligados à do outro. Sem nada disso, não grava.
 */
export function separarCategorias(): Promise<void> {
  return db.transaction('rw', db.categorias, db.lancamentos, db.recorrencias, separarNaTransacao)
}

async function separarNaTransacao(transacao: Transaction): Promise<void> {
  const antes = {
    categorias: await transacao.table('categorias').toArray(),
    lancamentos: await transacao.table('lancamentos').toArray(),
    recorrencias: await transacao.table('recorrencias').toArray(),
  }
  const depois = separarPorTipo(antes)

  for (const nome of ['categorias', 'lancamentos', 'recorrencias'] as const) {
    await transacao.table(nome).bulkPut(depois[nome].filter((registro, indice) => registro !== antes[nome][indice]))
  }
}
