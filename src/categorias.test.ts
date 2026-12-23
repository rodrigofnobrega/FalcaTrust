import { expect, test } from 'vitest'
import { comANova, descreverUso, erroDaExclusao, erroDoNome } from './categorias'

const mercado = { id: 1, nome: 'Mercado' }
const saude = { id: 2, nome: 'Saúde' }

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
