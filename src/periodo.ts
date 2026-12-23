import { addDays, addMonths, addWeeks, addYears, endOfMonth, endOfWeek, endOfYear, parseISO, startOfMonth, startOfWeek, startOfYear } from 'date-fns'
import { hoje, paraIso } from './datas'
import { db, type Lancamento } from './db'

export type Recorte = 'dia' | 'semana' | 'mes' | 'ano'

/** Primeiro e último dia, ambos incluídos, como AAAA-MM-DD. */
export interface Periodo {
  inicio: string
  fim: string
}

/** A semana vai de domingo a sábado, o padrão do date-fns sem locale. */
const RECORTES = {
  dia: { inicio: (data: Date) => data, fim: (data: Date) => data, andar: addDays },
  semana: { inicio: startOfWeek, fim: endOfWeek, andar: addWeeks },
  mes: { inicio: startOfMonth, fim: endOfMonth, andar: addMonths },
  ano: { inicio: startOfYear, fim: endOfYear, andar: addYears },
}

const diaEMes = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })
const diaEMesCurto = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' })
const mesEAno = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

/** Período do recorte que contém a data. */
export function periodoDe(recorte: Recorte, data: string): Periodo {
  const { inicio, fim } = RECORTES[recorte]
  return { inicio: paraIso(inicio(parseISO(data))), fim: paraIso(fim(parseISO(data))) }
}

/** Data a tantos períodos de distância, no último dia do mês quando o dia não existe no destino. */
export function andarPeriodo(recorte: Recorte, data: string, passos: number): string {
  return paraIso(RECORTES[recorte].andar(parseISO(data), passos))
}

/** Nome do período que contém a data, com o ano só quando ele não é óbvio. */
export function nomeDoPeriodo(recorte: Recorte, data: string): string {
  const dia = parseISO(data)
  const anoAtual = parseISO(hoje()).getFullYear()

  switch (recorte) {
    case 'dia': {
      const texto = diaEMes.format(dia) + (dia.getFullYear() === anoAtual ? '' : ` de ${dia.getFullYear()}`)
      return data === hoje() ? `Hoje, ${texto}` : texto
    }
    case 'semana': {
      // À meia-noite: o fim do dia vira o dia seguinte se o formatador estiver em um fuso à frente.
      const sabado = addDays(startOfWeek(dia), 6)
      const texto = `${diaEMesCurto.format(startOfWeek(dia))} a ${diaEMesCurto.format(sabado)}`
      return sabado.getFullYear() === anoAtual ? texto : `${texto} ${sabado.getFullYear()}`
    }
    case 'mes':
      return mesEAno.format(dia)
    case 'ano':
      return String(dia.getFullYear())
  }
}

/** Somas em centavos. O saldo é negativo quando saiu mais do que entrou. */
export function totaisDe(lancamentos: Lancamento[]) {
  const somar = (tipo: Lancamento['tipo']) =>
    lancamentos.reduce((total, lancamento) => (lancamento.tipo === tipo ? total + lancamento.valor : total), 0)
  const gasto = somar('saida')
  const entradas = somar('entrada')
  return { gasto, entradas, saldo: entradas - gasto }
}

export function listarLancamentosDoPeriodo({ inicio, fim }: Periodo): Promise<Lancamento[]> {
  return db.lancamentos.where('data').between(inicio, fim, true, true).toArray()
}
