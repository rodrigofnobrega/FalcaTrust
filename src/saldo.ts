import { hoje } from './datas'
import { db, type AjusteDoSaldo, type Lancamento } from './db'
import { listarLancamentosDoPeriodo, periodoDe, totaisDe } from './periodo'
import { gerarLancamentos } from './recorrencias'

export interface Conta {
  /** Em centavos, negativo quando a conta está no vermelho. */
  saldo: number
  /** Se a pessoa já disse quanto tinha neste mês. */
  informada: boolean
}

/**
 * Quanto há na conta na data de hoje. Nada é gravado na virada: a conta recomeça do zero
 * porque só valem o ajuste e os lançamentos do próprio mês.
 */
export function contaEm(dataDeHoje: string, lancamentos: Lancamento[], ajuste?: AjusteDoSaldo): Conta {
  const movimento = movimentoDoMes(dataDeHoje, lancamentos)
  const informada = ajuste?.mes === mesDe(dataDeHoje)
  return { saldo: informada ? movimento + ajuste.valor : movimento, informada }
}

/** A diferença entre o saldo informado e o que os lançamentos do mês já explicam. */
export function ajustePara(saldo: number, dataDeHoje: string, lancamentos: Lancamento[]): AjusteDoSaldo {
  return { mes: mesDe(dataDeHoje), valor: saldo - movimentoDoMes(dataDeHoje, lancamentos) }
}

export async function lerConta(dataDeHoje: string): Promise<Conta> {
  const lancamentos = await listarLancamentosDoPeriodo(periodoDe('mes', dataDeHoje))
  return contaEm(dataDeHoje, lancamentos, await db.ajusteDoSaldo.toCollection().first())
}

/** Faz o saldo de hoje ser o valor informado, em centavos. */
export function informarSaldo(saldo: number): Promise<void> {
  return db.transaction('rw', db.ajusteDoSaldo, db.recorrencias, db.lancamentos, async () => {
    // Uma recorrência vencida e ainda não gerada mudaria o saldo logo depois de informado.
    await gerarLancamentos()

    const dataDeHoje = hoje()
    const lancamentos = await listarLancamentosDoPeriodo(periodoDe('mes', dataDeHoje))
    await db.ajusteDoSaldo.clear()
    await db.ajusteDoSaldo.add(ajustePara(saldo, dataDeHoje, lancamentos))
  })
}

function movimentoDoMes(dataDeHoje: string, lancamentos: Lancamento[]): number {
  const { inicio } = periodoDe('mes', dataDeHoje)
  return totaisDe(lancamentos.filter(({ data }) => data >= inicio && data <= dataDeHoje)).saldo
}

function mesDe(data: string): string {
  return data.slice(0, 'AAAA-MM'.length)
}
