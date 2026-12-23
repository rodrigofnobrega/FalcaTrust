import { eachDayOfInterval, eachMonthOfInterval, parseISO } from 'date-fns'
import { paraIso } from './datas'
import type { Categoria, Lancamento } from './db'
import type { Periodo, Recorte } from './periodo'

const diaEMes = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })
const nomeDoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long' })

/** Gasto de um dia (AAAA-MM-DD) ou, na visão de ano, de um mês (AAAA-MM). */
export interface Ponto {
  data: string
  gasto: number
}

/** Só as categorias com saída, da que mais levou para a que menos levou. */
export function gastosPorCategoria(lancamentos: Lancamento[], categorias: Categoria[]) {
  const nomes = new Map(categorias.map(({ id, nome }) => [id, nome]))
  return [...somarSaidas(lancamentos, ({ categoriaId }) => categoriaId)]
    .map(([id, gasto]) => ({ id, nome: nomes.get(id) ?? '', gasto }))
    .sort((a, b) => b.gasto - a.gasto || a.nome.localeCompare(b.nome, 'pt-BR'))
}

/** Um ponto por dia do período, ou por mês no ano, inclusive os sem gasto. */
export function evolucaoDosGastos(recorte: Recorte, { inicio, fim }: Periodo, lancamentos: Lancamento[]): Ponto[] {
  const anual = recorte === 'ano'
  const tamanhoDaChave = anual ? 'AAAA-MM'.length : 'AAAA-MM-DD'.length
  const somas = somarSaidas(lancamentos, ({ data }) => data.slice(0, tamanhoDaChave))
  const intervalo = { start: parseISO(inicio), end: parseISO(fim) }
  const datas = anual ? eachMonthOfInterval(intervalo) : eachDayOfInterval(intervalo)

  return datas.map((data) => {
    const chave = paraIso(data).slice(0, tamanhoDaChave)
    return { data: chave, gasto: somas.get(chave) ?? 0 }
  })
}

/** "5 de dezembro" para um dia e "dezembro" para um mês. */
export function nomeDoPonto(data: string): string {
  const formato = data.length === 'AAAA-MM'.length ? nomeDoMes : diaEMes
  return formato.format(parseISO(data))
}

/** Rótulo curto do eixo. No mês, só de sete em sete dias, para caber em 360 px. */
export function rotuloDoEixo(recorte: Recorte, posicao: number): string {
  if (recorte === 'semana') return 'DSTQQSS'[posicao]
  if (recorte === 'ano') return 'JFMAMJJASOND'[posicao]
  return posicao % 7 === 0 ? String(posicao + 1) : ''
}

function somarSaidas<T>(lancamentos: Lancamento[], chaveDe: (lancamento: Lancamento) => T): Map<T, number> {
  const somas = new Map<T, number>()
  for (const lancamento of lancamentos) {
    if (lancamento.tipo !== 'saida') continue
    const chave = chaveDe(lancamento)
    somas.set(chave, (somas.get(chave) ?? 0) + lancamento.valor)
  }
  return somas
}
