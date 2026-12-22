import { expect, test } from 'vitest'
import { anosDaPagina, mesesDoAno, moverFoco, semanasDoMes, type Nivel } from './calendario'
import { paraIso } from './datas'

const terca = new Date(2026, 11, 22)

test.each<[Nivel, string, string]>([
  ['dias', 'ArrowLeft', '2026-12-21'],
  ['dias', 'ArrowRight', '2026-12-23'],
  ['dias', 'ArrowUp', '2026-12-15'],
  ['dias', 'ArrowDown', '2026-12-29'],
  ['dias', 'Home', '2026-12-20'],
  ['dias', 'End', '2026-12-26'],
  ['dias', 'PageUp', '2026-11-22'],
  ['dias', 'PageDown', '2027-01-22'],
  ['meses', 'ArrowRight', '2027-01-22'],
  ['meses', 'ArrowUp', '2026-09-22'],
  ['meses', 'Home', '2026-10-22'],
  ['meses', 'End', '2026-12-22'],
  ['meses', 'PageUp', '2025-12-22'],
  ['anos', 'ArrowLeft', '2025-12-22'],
  ['anos', 'ArrowDown', '2029-12-22'],
  ['anos', 'Home', '2025-12-22'],
  ['anos', 'End', '2027-12-22'],
  ['anos', 'PageDown', '2038-12-22'],
])('em %s, %s leva a %s', (nivel, tecla, esperado) => {
  expect(paraIso(moverFoco(terca, nivel, tecla)!)).toBe(esperado)
})

test('ignora as outras teclas', () => {
  expect(moverFoco(terca, 'dias', 'Tab')).toBeNull()
})

test('para no último dia quando o mês de destino é mais curto', () => {
  expect(paraIso(moverFoco(new Date(2026, 0, 31), 'dias', 'PageDown')!)).toBe('2026-02-28')
  expect(paraIso(mesesDoAno(new Date(2026, 0, 31))[1])).toBe('2026-02-28')
  expect(paraIso(anosDaPagina(new Date(2024, 1, 29))[1])).toBe('2017-02-28')
})

test('monta as semanas de domingo a sábado', () => {
  const semanas = semanasDoMes(terca)
  expect(semanas).toHaveLength(5)
  expect(semanas.every((semana) => semana.length === 7 && semana[0].getDay() === 0)).toBe(true)
  expect(paraIso(semanas[0][0])).toBe('2026-11-29')
  expect(paraIso(semanas[4][6])).toBe('2027-01-02')
})

test('mostra de quatro a seis semanas, conforme o mês', () => {
  expect(semanasDoMes(new Date(2026, 1, 1))).toHaveLength(4)
  expect(semanasDoMes(new Date(2026, 7, 1))).toHaveLength(6)
})

test('agrupa os anos em páginas de doze', () => {
  const anos = anosDaPagina(terca).map((data) => data.getFullYear())
  expect([anos[0], anos.at(-1), anos.length]).toEqual([2016, 2027, 12])
})
