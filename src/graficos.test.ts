import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { Categoria, Lancamento, Tipo } from './db'
import { evolucaoDosGastos, gastosPorCategoria, nomeDoPonto, rotuloDoEixo } from './graficos'
import { periodoDe, totaisDe, type Recorte } from './periodo'

beforeEach(() => {
  vi.stubEnv('TZ', 'America/Sao_Paulo')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

const categorias: Categoria[] = [
  { id: 1, tipo: 'saida', nome: 'Mercado' },
  { id: 2, tipo: 'saida', nome: 'Moradia' },
  { id: 3, tipo: 'entrada', nome: 'Salário' },
]

function lancar(data: string, valor: number, categoriaId = 1, tipo: Tipo = 'saida'): Lancamento {
  return { id: valor, tipo, valor, data, categoriaId }
}

const lancamentos = [
  lancar('2028-02-01', 1000),
  lancar('2028-02-01', 250),
  lancar('2028-02-29', 5000, 2),
  lancar('2028-02-10', 90000, 3, 'entrada'),
]

test('por categoria: só saídas, da maior para a menor', () => {
  expect(gastosPorCategoria(lancamentos, categorias)).toEqual([
    { id: 2, nome: 'Moradia', gasto: 5000 },
    { id: 1, nome: 'Mercado', gasto: 1250 },
  ])
})

test('por dia: todos os dias do mês, com o 29 de fevereiro e os dias sem gasto', () => {
  const pontos = evolucaoDosGastos('mes', periodoDe('mes', '2028-02-10'), lancamentos)

  expect(pontos).toHaveLength(29)
  expect(pontos[0]).toEqual({ data: '2028-02-01', gasto: 1250 })
  expect(pontos[1]).toEqual({ data: '2028-02-02', gasto: 0 })
  expect(pontos[9]).toEqual({ data: '2028-02-10', gasto: 0 })
  expect(pontos[28]).toEqual({ data: '2028-02-29', gasto: 5000 })
})

test('por dia: a semana vai de domingo a sábado, mesmo virando o ano', () => {
  const pontos = evolucaoDosGastos('semana', periodoDe('semana', '2026-12-31'), [lancar('2027-01-01', 700)])

  expect(pontos.map(({ data }) => data)).toEqual([
    '2026-12-27',
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
  ])
  expect(pontos[5].gasto).toBe(700)
})

test('por mês do ano: os doze, somando os dias de cada um', () => {
  const doAno = [...lancamentos, lancar('2028-12-31', 300)]
  const pontos = evolucaoDosGastos('ano', periodoDe('ano', '2028-06-15'), doAno)

  expect(pontos).toHaveLength(12)
  expect(pontos.map(({ gasto }) => gasto)).toEqual([0, 6250, 0, 0, 0, 0, 0, 0, 0, 0, 0, 300])
  expect(pontos[1].data).toBe('2028-02')
})

test.each<Recorte>(['semana', 'mes', 'ano'])('a soma de cada gráfico é o total gasto: %s', (recorte) => {
  const periodo = periodoDe(recorte, '2028-02-01')
  const doPeriodo = lancamentos.filter(({ data }) => data >= periodo.inicio && data <= periodo.fim)
  const somar = (itens: { gasto: number }[]) => itens.reduce((total, { gasto }) => total + gasto, 0)

  expect(somar(gastosPorCategoria(doPeriodo, categorias))).toBe(totaisDe(doPeriodo).gasto)
  expect(somar(evolucaoDosGastos(recorte, periodo, doPeriodo))).toBe(totaisDe(doPeriodo).gasto)
})

test('o nome do ponto é o dia ou o mês', () => {
  expect(nomeDoPonto('2026-12-05')).toBe('5 de dezembro')
  expect(nomeDoPonto('2026-12')).toBe('dezembro')
})

test('o eixo do mês é rotulado de sete em sete dias', () => {
  const rotulos = Array.from({ length: 31 }, (_, i) => rotuloDoEixo('mes', i)).filter(Boolean)
  expect(rotulos).toEqual(['1', '8', '15', '22', '29'])
  expect(rotuloDoEixo('semana', 0)).toBe('D')
  expect(rotuloDoEixo('ano', 11)).toBe('D')
})
