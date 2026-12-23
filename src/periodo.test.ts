import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { Lancamento, Tipo } from './db'
import { andarPeriodo, nomeDoPeriodo, periodoDe, totaisDe, type Recorte } from './periodo'

beforeEach(() => {
  vi.stubEnv('TZ', 'America/Sao_Paulo')
  vi.useFakeTimers({ now: new Date('2026-12-22T23:30:00-03:00') })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

test.each<[Recorte, string, string, string]>([
  ['dia', '2026-12-31', '2026-12-31', '2026-12-31'],
  ['semana', '2026-12-22', '2026-12-20', '2026-12-26'],
  ['semana', '2026-12-20', '2026-12-20', '2026-12-26'],
  ['semana', '2026-12-26', '2026-12-20', '2026-12-26'],
  ['semana', '2027-01-01', '2026-12-27', '2027-01-02'],
  ['mes', '2026-12-22', '2026-12-01', '2026-12-31'],
  ['mes', '2026-02-10', '2026-02-01', '2026-02-28'],
  ['mes', '2028-02-10', '2028-02-01', '2028-02-29'],
  ['ano', '2028-02-29', '2028-01-01', '2028-12-31'],
])('o período de %s com %s vai de %s a %s', (recorte, data, inicio, fim) => {
  expect(periodoDe(recorte, data)).toEqual({ inicio, fim })
})

test.each<[Recorte, string, number, string]>([
  ['dia', '2026-12-31', 1, '2027-01-01'],
  ['dia', '2028-02-28', 1, '2028-02-29'],
  ['semana', '2026-12-22', 1, '2026-12-29'],
  ['semana', '2027-01-01', -1, '2026-12-25'],
  ['mes', '2026-12-22', 1, '2027-01-22'],
  ['mes', '2026-01-31', 1, '2026-02-28'],
  ['mes', '2028-01-31', 1, '2028-02-29'],
  ['ano', '2028-02-29', 1, '2029-02-28'],
])('em %s, %s andando %i chega a %s', (recorte, data, passos, esperado) => {
  expect(andarPeriodo(recorte, data, passos)).toBe(esperado)
})

describe('ir e voltar retorna ao mesmo período', () => {
  test.each<Recorte>(['dia', 'semana', 'mes', 'ano'])('%s', (recorte) => {
    for (const data of ['2026-01-31', '2026-12-31', '2027-01-01', '2028-02-29', '2028-03-31']) {
      for (const passos of [1, -1]) {
        const volta = andarPeriodo(recorte, andarPeriodo(recorte, data, passos), -passos)
        expect(periodoDe(recorte, volta)).toEqual(periodoDe(recorte, data))
      }
    }
  })
})

test.each<[Recorte, string, string]>([
  ['dia', '2026-12-22', 'Hoje, 22 de dezembro'],
  ['dia', '2025-12-22', '22 de dezembro de 2025'],
  ['semana', '2026-12-22', '20 de dez. a 26 de dez.'],
  ['semana', '2026-12-31', '27 de dez. a 2 de jan. 2027'],
  ['mes', '2026-12-22', 'dezembro de 2026'],
  ['ano', '2026-12-22', '2026'],
])('o nome de %s com %s é "%s"', (recorte, data, nome) => {
  expect(nomeDoPeriodo(recorte, data)).toBe(nome)
})

test('soma o que saiu e o que entrou, com saldo negativo quando faltou', () => {
  const lancar = (tipo: Tipo, valor: number): Lancamento => ({ id: valor, tipo, valor, data: '2026-12-22', categoriaId: 1 })
  expect(totaisDe([lancar('saida', 1000), lancar('saida', 250), lancar('entrada', 500)])).toEqual({
    gasto: 1250,
    entradas: 500,
    saldo: -750,
  })
  expect(totaisDe([])).toEqual({ gasto: 0, entradas: 0, saldo: 0 })
})
