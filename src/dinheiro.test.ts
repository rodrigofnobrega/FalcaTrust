import { expect, test } from 'vitest'
import { formatarReais, formatarSaldo, lerDigitacao, lerReais } from './dinheiro'

test.each([
  [0, 'R$ 0,00'],
  [5, 'R$ 0,05'],
  [123456, 'R$ 1.234,56'],
  [-1050, '-R$ 10,50'],
])('formata %i centavos como %s', (centavos, esperado) => {
  // O Intl separa o símbolo do número com espaço não separável.
  expect(formatarReais(centavos).replaceAll('\u00a0', ' ')).toBe(esperado)
})

test.each([
  [431827, 'R$ 4.318,27'],
  [0, 'R$ 0,00'],
  [-0, 'R$ 0,00'],
  [-26435, '−R$ 264,35'],
])('formata o saldo de %i centavos como %s', (centavos, esperado) => {
  expect(formatarSaldo(centavos).replaceAll('\u00a0', ' ')).toBe(esperado)
})

test.each([
  ['10', 1000],
  ['10,5', 1050],
  ['0,07', 7],
  ['1234,56', 123456],
  ['1.234.567,89', 123456789],
  [' R$ 19,99 ', 1999],
])('lê "%s" como %i centavos', (texto, esperado) => {
  expect(lerReais(texto)).toBe(esperado)
})

test.each(['', 'abc', '10.50', '1.23,00', '1,234', '-5', '10,', '99999999999999999'])(
  'recusa "%s"',
  (texto) => {
    expect(lerReais(texto)).toBeNull()
  },
)

test('lê de volta o que formatou', () => {
  expect(lerReais(formatarReais(123456))).toBe(123456)
})

test.each([
  ['', 0],
  ['R$ 0,00', 0],
  ['R$ 0,005', 5],
  ['R$ 0,0', 0],
  ['R$ 1,999', 1999],
  ['R$ 999.999.999,991', 99999999999],
])('lê a digitação "%s" como %i centavos', (texto, esperado) => {
  expect(lerDigitacao(texto)).toBe(esperado)
})
