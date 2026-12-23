import { addMonths, getDate, getDaysInMonth, parseISO, setDate, startOfMonth } from 'date-fns'
import { hoje, paraIso } from './datas'
import { db, type Lancamento, type Recorrencia } from './db'
import { errosDoLancamento, limparDescricao, salvarLancamento, type ErrosDoLancamento, type Rascunho } from './lancamentos'

/** Recorrência em edição, que fica sem categoria ao trocar de tipo. */
export type RecorrenciaEmEdicao = Omit<Recorrencia, 'categoriaId'> & Pick<Rascunho, 'categoriaId'>

/** O que uma recorrência gera, com a `ultimaDataGerada` que impede gerar de novo. */
interface Geracao {
  lancamentos: Omit<Lancamento, 'id'>[]
  ultimaDataGerada: string
}

/** Um lançamento por mês, do mês seguinte ao último gerado até hoje. */
export function gerarVencidos(recorrencia: Recorrencia, dataDeHoje: string): Geracao {
  const { tipo, valor, categoriaId, descricao, diaDoMes } = recorrencia
  const lancamentos: Geracao['lancamentos'] = []
  let { ultimaDataGerada } = recorrencia

  for (let data = proximaData(ultimaDataGerada, diaDoMes); data <= dataDeHoje; data = proximaData(data, diaDoMes)) {
    lancamentos.push({ tipo, valor, data, categoriaId, descricao })
    ultimaDataGerada = data
  }
  return { lancamentos, ultimaDataGerada }
}

/** Explica o que acontece com um dia que nem todo mês tem, ou vazio se todos tiverem. */
export function avisoDeMesCurto(diaDoMes: number): string {
  return diaDoMes > 28 ? 'Nos meses mais curtos, cai no último dia.' : ''
}

/** Na ordem do dia do mês. */
export function listarRecorrencias(): Promise<Recorrencia[]> {
  return db.recorrencias.toCollection().sortBy('diaDoMes')
}

/** Cria os lançamentos vencidos de todas as recorrências. */
export function gerarLancamentos(): Promise<void> {
  // Ler, criar e avançar a data em uma só transação faz outra aba esperar e já encontrar a data avançada.
  return db.transaction('rw', db.recorrencias, db.lancamentos, async () => {
    for (const recorrencia of await db.recorrencias.toArray()) {
      const { lancamentos, ultimaDataGerada } = gerarVencidos(recorrencia, hoje())
      if (lancamentos.length === 0) continue
      await db.lancamentos.bulkAdd(lancamentos)
      await db.recorrencias.update(recorrencia.id, { ultimaDataGerada })
    }
  })
}

/** Cria o lançamento e a recorrência que o repete. Devolve os erros que impediram, ou null. */
export function salvarLancamentoRecorrente(rascunho: Rascunho): Promise<ErrosDoLancamento | null> {
  return db.transaction('rw', db.recorrencias, db.lancamentos, db.categorias, async () => {
    const erros = await salvarLancamento(rascunho)
    if (erros) return erros

    const { tipo, valor, data, categoriaId, descricao } = rascunho
    await db.recorrencias.add({
      tipo,
      valor,
      categoriaId: categoriaId!,
      descricao: limparDescricao(descricao),
      diaDoMes: getDate(parseISO(data)),
      ultimaDataGerada: data,
    })
    await gerarLancamentos()
    return null
  })
}

/** Muda os próximos lançamentos da recorrência. Devolve os erros que impediram, ou null. */
export function salvarRecorrencia(recorrencia: RecorrenciaEmEdicao): Promise<ErrosDoLancamento | null> {
  const { id, tipo, valor, categoriaId, descricao, diaDoMes, ultimaDataGerada } = recorrencia

  return db.transaction('rw', db.recorrencias, db.lancamentos, db.categorias, async () => {
    const erros = errosDoLancamento({ tipo, valor, categoriaId, data: ultimaDataGerada }, await db.categorias.toArray())
    if (erros) return erros

    // Não regrava a `ultimaDataGerada`, que pode ter avançado enquanto a folha estava aberta.
    await db.recorrencias.update(id, { tipo, valor, categoriaId, descricao: limparDescricao(descricao), diaDoMes })
    // O novo dia pode já ter passado neste mês.
    await gerarLancamentos()
    return null
  })
}

/** O dia no mês seguinte ao da data, ou o último dia de um mês mais curto. */
function proximaData(data: string, diaDoMes: number): string {
  const mes = addMonths(startOfMonth(parseISO(data)), 1)
  return paraIso(setDate(mes, Math.min(diaDoMes, getDaysInMonth(mes))))
}
