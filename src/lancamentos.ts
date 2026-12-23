import { isValid, parseISO } from 'date-fns'
import { db, type Categoria, type Lancamento } from './db'

/** Lançamento em preenchimento, que pode ainda não ter categoria. */
export interface Rascunho extends Omit<Lancamento, 'id' | 'categoriaId'> {
  categoriaId?: number
}

/** O que corrigir em cada campo. */
export type ErrosDoLancamento = Partial<Record<keyof Rascunho, string>>

export function rascunhoEm(data: string): Rascunho {
  return { tipo: 'saida', valor: 0, data }
}

/** Diz o que corrigir em cada campo, ou null se o lançamento puder ser salvo. */
export function errosDoLancamento(
  { tipo, valor, data, categoriaId }: Rascunho,
  categorias: Categoria[],
): ErrosDoLancamento | null {
  const erros: ErrosDoLancamento = {}
  const doTipo = categorias.filter((categoria) => categoria.tipo === tipo)
  if (valor <= 0) erros.valor = 'Valor zerado não engana ninguém. Digite quanto foi.'
  if (!isValid(parseISO(data))) erros.data = 'Toda falcatrua tem data. Escolha o dia.'
  if (!doTipo.some(({ id }) => id === categoriaId)) erros.categoriaId = erroDaCategoria(doTipo)
  return Object.keys(erros).length > 0 ? erros : null
}

/** Do mais recente para o mais antigo. No mesmo dia, o último cadastrado vem primeiro. */
export function listarLancamentos(): Promise<Lancamento[]> {
  return db.lancamentos.orderBy('data').reverse().toArray()
}

/** Cria o lançamento, ou substitui o do `id`. Devolve os erros que impediram, ou null. */
export function salvarLancamento(rascunho: Rascunho, id?: number): Promise<ErrosDoLancamento | null> {
  return db.transaction('rw', db.lancamentos, db.categorias, async () => {
    const erros = errosDoLancamento(rascunho, await db.categorias.toArray())
    if (erros) return erros

    const dados = {
      ...rascunho,
      categoriaId: rascunho.categoriaId!,
      descricao: limparDescricao(rascunho.descricao),
    }
    await (id === undefined ? db.lancamentos.add(dados) : db.lancamentos.put({ ...dados, id }))
    return null
  })
}

/** Sem os espaços das pontas, ou undefined se não sobrar nada. */
export function limparDescricao(descricao?: string): string | undefined {
  return descricao?.trim() || undefined
}

function erroDaCategoria(categorias: Categoria[]): string {
  if (categorias.length === 0) return 'Falta o culpado. Crie a primeira categoria.'
  return 'Falta o culpado. Escolha uma categoria.'
}
