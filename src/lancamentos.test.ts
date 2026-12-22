import { expect, test } from 'vitest'
import { errosDoLancamento, rascunhoEm } from './lancamentos'

const categorias = [{ id: 1, nome: 'Mercado' }]
const valido = { ...rascunhoEm('2026-12-22'), valor: 1990, categoriaId: 1 }

test.each(['entrada', 'saida'] as const)('aceita uma %s completa, sem descrição', (tipo) => {
  expect(errosDoLancamento({ ...valido, tipo }, categorias)).toBeNull()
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
