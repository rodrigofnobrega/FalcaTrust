import { expect, test } from 'vitest'
import type { Lancamento } from './db'
import { agruparPorDia, estaFiltrando, filtrarLancamentos, rotuloDoDia, SEM_FILTRO, type Filtro } from './historico'

const base = { valor: 100, data: '2026-12-22' }
const lancamentos: Lancamento[] = [
  { ...base, id: 1, tipo: 'saida', categoriaId: 1 },
  { ...base, id: 2, tipo: 'saida', categoriaId: 2 },
  { ...base, id: 3, tipo: 'entrada', categoriaId: 1 },
]

test.each<[Filtro, number[]]>([
  [SEM_FILTRO, [1, 2, 3]],
  [{ tipo: 'saida' }, [1, 2]],
  [{ tipo: 'entrada' }, [3]],
  [{ tipo: 'todos', categoriaId: 1 }, [1, 3]],
  [{ tipo: 'saida', categoriaId: 1 }, [1]],
  [{ tipo: 'entrada', categoriaId: 2 }, []],
])('o filtro %o encontra %o', (filtro, ids) => {
  expect(filtrarLancamentos(lancamentos, filtro).map(({ id }) => id)).toEqual(ids)
})

test('só o filtro sem tipo nem categoria não está filtrando', () => {
  expect(estaFiltrando(SEM_FILTRO)).toBe(false)
  expect(estaFiltrando({ tipo: 'saida' })).toBe(true)
  expect(estaFiltrando({ tipo: 'todos', categoriaId: 1 })).toBe(true)
})

test('agrupa por dia sem mudar a ordem', () => {
  const datas = ['2027-01-02', '2026-12-22', '2026-12-22', '2025-12-22']
  const dias = agruparPorDia(datas.map((data, indice) => ({ ...lancamentos[0], id: 9 - indice, data })))

  expect(dias.map(([data, doDia]) => [data, doDia.map(({ id }) => id)])).toEqual([
    ['2027-01-02', [9]],
    ['2026-12-22', [8, 7]],
    ['2025-12-22', [6]],
  ])
})

test('sem lançamentos não há dias', () => {
  expect(agruparPorDia([])).toEqual([])
})

test.each([
  ['2026-12-22', '2026-12-22', 'Hoje'],
  ['2026-12-21', '2026-12-22', 'Ontem'],
  ['2025-12-31', '2026-01-01', 'Ontem'],
  ['2026-12-20', '2026-12-22', '20 de dezembro'],
  ['2026-12-23', '2026-12-22', '23 de dezembro'],
  ['2025-12-20', '2026-12-22', '20 de dezembro de 2025'],
  ['2027-01-02', '2026-12-22', '2 de janeiro de 2027'],
])('o dia %s visto em %s é "%s"', (data, referencia, rotulo) => {
  expect(rotuloDoDia(data, referencia)).toBe(rotulo)
})
