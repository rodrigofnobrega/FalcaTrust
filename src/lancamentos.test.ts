import { expect, test } from 'vitest'
import type { Categoria } from './db'
import { errosDoLancamento, rascunhoEm } from './lancamentos'

const categorias: Categoria[] = [
  { id: 1, tipo: 'saida', nome: 'Mercado' },
  { id: 3, tipo: 'entrada', nome: 'Salário' },
]
const valido = { ...rascunhoEm('2026-12-22'), valor: 1990, categoriaId: 1 }

test.each([
  ['entrada', 3],
  ['saida', 1],
] as const)('aceita uma %s completa, sem descrição', (tipo, categoriaId) => {
  expect(errosDoLancamento({ ...valido, tipo, categoriaId }, categorias)).toBeNull()
})

test.each([
  ['entrada', 1],
  ['saida', 3],
] as const)('recusa uma %s com a categoria do outro tipo', (tipo, categoriaId) => {
  expect(errosDoLancamento({ ...valido, tipo, categoriaId }, categorias)).toEqual({
    categoriaId: expect.stringMatching(/Escolha uma categoria/),
  })
})

test('sem nenhuma categoria do tipo, orienta a criar a primeira', () => {
  const [mercado] = categorias
  expect(errosDoLancamento({ ...valido, tipo: 'entrada' }, [mercado])?.categoriaId).toMatch(/Crie a primeira/)
})

test('aceita um centavo', () => {
  expect(errosDoLancamento({ ...valido, valor: 1 }, categorias)).toBeNull()
})

test.each([0, -1, -1990])('recusa o valor %i', (valor) => {
  expect(errosDoLancamento({ ...valido, valor }, categorias)).toEqual({ valor: expect.stringMatching(/Digite quanto foi/) })
})

test.each(['', '2026-02-30', 'ontem'])('recusa a data "%s"', (data) => {
  expect(errosDoLancamento({ ...valido, data }, categorias)).toEqual({ data: expect.stringMatching(/Escolha o dia/) })
})

test.each([undefined, 2])('recusa a categoria %s, que não existe', (categoriaId) => {
  expect(errosDoLancamento({ ...valido, categoriaId }, categorias)).toEqual({
    categoriaId: expect.stringMatching(/Escolha uma categoria/),
  })
})

test('sem nenhuma categoria, orienta a criar a primeira', () => {
  expect(errosDoLancamento({ ...valido, categoriaId: undefined }, [])?.categoriaId).toMatch(/Crie a primeira/)
})

test('aponta todos os campos de uma vez', () => {
  expect(Object.keys(errosDoLancamento(rascunhoEm(''), categorias)!).sort()).toEqual(['categoriaId', 'data', 'valor'])
})
