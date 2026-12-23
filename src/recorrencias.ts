import { addMonths, getDate, getDaysInMonth, parseISO, setDate, startOfMonth, subMonths } from 'date-fns'
import { hoje, paraIso } from './datas'
import { db, type Lancamento, type Recorrencia } from './db'
import { errosDoLancamento, limparDescricao, salvarLancamento, type ErrosDoLancamento, type Rascunho } from './lancamentos'

/** Recorrência em edição, que fica sem categoria ao trocar de tipo. A nova ainda não tem `id` nem data gerada. */
export type RecorrenciaEmEdicao = Omit<Recorrencia, 'id' | 'categoriaId' | 'ultimaDataGerada'> &
  Partial<Pick<Recorrencia, 'id' | 'ultimaDataGerada'>> &
  Pick<Rascunho, 'categoriaId'>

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

/** A próxima vez que o dia chega, contando hoje. */
export function primeiroLancamento(diaDoMes: number, dataDeHoje: string): string {
  return proximaData(antesDoPrimeiro(diaDoMes, dataDeHoje), diaDoMes)
}

/** A `ultimaDataGerada` de uma recorrência nova, para a geração começar no primeiro lançamento. */
export function antesDoPrimeiro(diaDoMes: number, dataDeHoje: string): string {
  const mes = startOfMonth(parseISO(dataDeHoje))
  const nesteMes = diaNoMes(mes, diaDoMes)
  return nesteMes < dataDeHoje ? nesteMes : diaNoMes(subMonths(mes, 1), diaDoMes)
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

/** Cria a recorrência, ou muda os próximos lançamentos dela. Devolve os erros que impediram, ou null. */
export function salvarRecorrencia(recorrencia: RecorrenciaEmEdicao): Promise<ErrosDoLancamento | null> {
  const { id, tipo, valor, categoriaId, descricao, diaDoMes } = recorrencia

  return db.transaction('rw', db.recorrencias, db.lancamentos, db.categorias, async () => {
    const ultimaDataGerada = recorrencia.ultimaDataGerada ?? antesDoPrimeiro(diaDoMes, hoje())
    const erros = errosDoLancamento({ tipo, valor, categoriaId, data: ultimaDataGerada }, await db.categorias.toArray())
    if (erros) return erros

    const dados = { tipo, valor, categoriaId: categoriaId!, descricao: limparDescricao(descricao), diaDoMes }
    // Ao editar, não regrava a `ultimaDataGerada`, que pode ter avançado enquanto a folha estava aberta.
    await (id === undefined
      ? db.recorrencias.add({ ...dados, ultimaDataGerada })
      : db.recorrencias.update(id, dados))
    // O dia pode ser hoje ou, ao editar, já ter passado neste mês.
    await gerarLancamentos()
    return null
  })
}

/** O dia no mês seguinte ao da data. */
function proximaData(data: string, diaDoMes: number): string {
  return diaNoMes(addMonths(startOfMonth(parseISO(data)), 1), diaDoMes)
}

/** O dia no mês, ou o último dia de um mês mais curto. */
function diaNoMes(mes: Date, diaDoMes: number): string {
  return paraIso(setDate(mes, Math.min(diaDoMes, getDaysInMonth(mes))))
}
