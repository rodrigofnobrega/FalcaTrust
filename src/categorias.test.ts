import { expect, test } from 'vitest'
import {
  agruparPorTipo,
  buscarCategorias,
  comANova,
  descreverResultado,
  descreverUso,
  erroDaExclusao,
  erroDoNome,
  trocarTipo,
} from './categorias'
import type { Categoria, Tipo } from './db'
import type { Filtro } from './historico'

const mercado: Categoria = { id: 1, tipo: 'saida', nome: 'Mercado' }
const saude: Categoria = { id: 2, tipo: 'saida', nome: 'Saúde' }
const salario: Categoria = { id: 4, tipo: 'entrada', nome: 'Salário' }

test('recusa nome vazio', () => {
  expect(erroDoNome('', [])).toMatch(/sem nome/)
})

test.each(['Mercado', 'mercado', 'MERCADO', 'SAÚDE', 'Sau\u0301de'])('recusa "%s" por já existir', (nome) => {
  expect(erroDoNome(nome, [mercado, saude])).toMatch(/já está na lista/)
})

test.each(['Mercadinho', 'Saude', 'Mercado 2', '🛒'])('aceita "%s"', (nome) => {
  expect(erroDoNome(nome, [mercado, saude, { id: 3, nome: '🍕' }])).toBeNull()
})

test('exclui sem destino quando não está em uso', () => {
  expect(erroDaExclusao(false, [])).toBeNull()
  expect(erroDaExclusao(false, [saude])).toBeNull()
})

test('exige outra categoria existente quando está em uso', () => {
  expect(erroDaExclusao(true, [saude])).toMatch(/Escolha uma categoria/)
  expect(erroDaExclusao(true, [saude], mercado.id)).toMatch(/Escolha uma categoria/)
  expect(erroDaExclusao(true, [saude], saude.id)).toBeNull()
})

test('impede excluir a única categoria quando está em uso', () => {
  expect(erroDaExclusao(true, [])).toMatch(/única/)
})

test.each([
  [0, 0, ''],
  [1, 0, '1 lançamento'],
  [0, 2, '2 recorrências'],
  [3, 1, '3 lançamentos e 1 recorrência'],
])('descreve o uso de %i lançamentos e %i recorrências', (lancamentos, recorrencias, esperado) => {
  expect(descreverUso({ ...mercado, lancamentos, recorrencias })).toBe(esperado)
})

test('mostra a categoria recém-criada antes de a consulta trazê-la', () => {
  expect(comANova([], saude)).toEqual([saude])
  expect(comANova([mercado], saude)).toEqual([mercado, saude])
})

test('não repete a categoria nova quando a consulta já a traz', () => {
  expect(comANova([mercado, saude], saude)).toEqual([mercado, saude])
  expect(comANova([mercado])).toEqual([mercado])
})

test('agrupa por tipo, na ordem recebida e sem mostrar um grupo vazio', () => {
  expect(agruparPorTipo([saude, salario, mercado])).toEqual([
    { tipo: 'entrada', titulo: 'Entradas', doTipo: [salario] },
    { tipo: 'saida', titulo: 'Saídas', doTipo: [saude, mercado] },
  ])
  expect(agruparPorTipo([mercado])).toEqual([{ tipo: 'saida', titulo: 'Saídas', doTipo: [mercado] }])
  expect(agruparPorTipo([])).toEqual([])
})

test('trocar o tipo solta a categoria do outro e mantém o resto', () => {
  const escolha = { tipo: 'saida' as const, categoriaId: mercado.id, valor: 1990 }
  expect(trocarTipo<{ tipo: Tipo; categoriaId?: number }>(escolha, 'entrada', [mercado, salario])).toEqual({
    tipo: 'entrada',
    categoriaId: undefined,
    valor: 1990,
  })
})

test('trocar o tipo mantém a categoria que serve para o novo', () => {
  const todos: Filtro = { tipo: 'todos', categoriaId: salario.id }
  expect(trocarTipo(todos, 'entrada', [mercado, salario])).toEqual({ tipo: 'entrada', categoriaId: salario.id })
  expect(trocarTipo(todos, 'saida', [mercado, salario])).toEqual({ tipo: 'saida', categoriaId: undefined })

  const entradas: Filtro = { tipo: 'entrada', categoriaId: salario.id }
  expect(trocarTipo(entradas, 'todos', [mercado, salario])).toEqual(todos)
})

const emoji: Categoria = { id: 5, tipo: 'saida', nome: '🍕' }
const todas = [mercado, saude, salario, emoji]

test.each([
  ['merc', [mercado]],
  ['CADO', [mercado]],
  ['saude', [saude]],
  ['SAÚ', [saude]],
  ['Sau\u0301de', [saude]],
  ['  ala  ', [salario]],
  ['sa', [saude, salario]],
  ['🍕', [emoji]],
  ['', todas],
  ['   ', todas],
  ['xyz', []],
])('a busca por "%s" olha qualquer parte do nome, sem caixa nem acentos', (busca, esperadas) => {
  expect(buscarCategorias(todas, busca)).toEqual(esperadas)
})

test('a busca encontra um nome acentuado em NFD', () => {
  expect(buscarCategorias([{ ...saude, nome: 'Sau\u0301de' }], 'saúde')).toHaveLength(1)
})

test('descreve o resultado da busca', () => {
  expect(descreverResultado(0)).toMatch(/Nenhum suspeito/)
  expect(descreverResultado(1)).toBe('1 categoria encontrada')
  expect(descreverResultado(2)).toBe('2 categorias encontradas')
})
