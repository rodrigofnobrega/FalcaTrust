import { expect, test } from 'vitest'
import type { Categoria, Lancamento, Recorrencia, Tipo } from './db'
import { separarPorTipo } from './separacao'

const lancar = (id: number, tipo: Tipo, categoriaId: number): Lancamento => ({
  id,
  tipo,
  categoriaId,
  valor: id * 100,
  data: '2026-12-22',
  descricao: `Registro ${id}`,
})

const repetir = (id: number, tipo: Tipo, categoriaId: number): Recorrencia => ({
  id,
  tipo,
  categoriaId,
  valor: id * 100,
  diaDoMes: 31,
  ultimaDataGerada: '2026-11-30',
})

test('converte cada categoria conforme o uso', () => {
  const lancamentos = [lancar(1, 'entrada', 1), lancar(2, 'saida', 2), lancar(3, 'entrada', 3), lancar(4, 'saida', 3)]
  const categorias = [
    { id: 1, nome: 'Salário' },
    { id: 2, nome: 'Mercado' },
    { id: 3, nome: 'Casa' },
    { id: 4, nome: 'Lazer' },
  ]

  expect(separarPorTipo({ categorias, lancamentos, recorrencias: [] })).toEqual({
    categorias: [
      { id: 1, tipo: 'entrada', nome: 'Salário' },
      { id: 2, tipo: 'saida', nome: 'Mercado' },
      { id: 3, tipo: 'saida', nome: 'Casa' },
      { id: 4, tipo: 'saida', nome: 'Lazer' },
      { id: 5, tipo: 'entrada', nome: 'Casa' },
    ],
    // Só o vínculo muda: valor, data, descrição e id continuam.
    lancamentos: [lancamentos[0], lancamentos[1], { ...lancamentos[2], categoriaId: 5 }, lancamentos[3]],
    recorrencias: [],
  })
})

test('recorrência conta como uso, sozinha ou junto com lançamentos', () => {
  const categorias = [
    { id: 1, nome: 'Salário' },
    { id: 2, nome: 'Casa' },
  ]
  const lancamentos = [lancar(1, 'saida', 2)]
  const recorrencias = [repetir(1, 'entrada', 1), repetir(2, 'entrada', 2), repetir(3, 'saida', 2)]

  expect(separarPorTipo({ categorias, lancamentos, recorrencias })).toEqual({
    categorias: [
      { id: 1, tipo: 'entrada', nome: 'Salário' },
      { id: 2, tipo: 'saida', nome: 'Casa' },
      { id: 3, tipo: 'entrada', nome: 'Casa' },
    ],
    lancamentos,
    recorrencias: [recorrencias[0], { ...recorrencias[1], categoriaId: 3 }, recorrencias[2]],
  })
})

test('várias usadas nos dois tipos ganham ids novos e diferentes, sem colidir com os que existem', () => {
  const { categorias, lancamentos } = separarPorTipo({
    categorias: [
      { id: 9, nome: 'Casa' },
      { id: 2, nome: 'Pix' },
      { id: 5, nome: 'Lazer' },
    ],
    lancamentos: [
      lancar(1, 'saida', 2),
      lancar(2, 'entrada', 2),
      lancar(3, 'entrada', 9),
      lancar(4, 'saida', 9),
      lancar(5, 'entrada', 2),
    ],
    recorrencias: [],
  })

  expect(new Set(categorias.map(({ id }) => id)).size).toBe(5)
  expect(categorias.slice(3)).toEqual([
    { id: 10, tipo: 'entrada', nome: 'Pix' },
    { id: 11, tipo: 'entrada', nome: 'Casa' },
  ])
  expect(lancamentos.map(({ categoriaId }) => categoriaId)).toEqual([2, 10, 11, 9, 10])
})

test('sem nada cadastrado, continua sem nada', () => {
  const vazio = { categorias: [], lancamentos: [], recorrencias: [] }
  expect(separarPorTipo(vazio)).toEqual(vazio)
})

test('repetir a conversão devolve os mesmos objetos, para nada ser gravado de novo', () => {
  const uma = separarPorTipo({
    categorias: [{ id: 1, nome: 'Casa' }],
    lancamentos: [lancar(1, 'entrada', 1), lancar(2, 'saida', 1)],
    recorrencias: [repetir(1, 'entrada', 1)],
  })
  const duas = separarPorTipo(uma)

  for (const lista of ['categorias', 'lancamentos', 'recorrencias'] as const) {
    expect(duas[lista]).toHaveLength(uma[lista].length)
    duas[lista].forEach((registro, indice) => expect(registro).toBe(uma[lista][indice]))
  }
})

test('conserta o que uma aba na versão antiga gravou por cima dos dados já separados', () => {
  const casa: Categoria = { id: 1, tipo: 'saida', nome: 'Casa' }
  const casaDeEntrada: Categoria = { id: 2, tipo: 'entrada', nome: 'casa' }
  const mercado: Categoria = { id: 3, tipo: 'saida', nome: 'Mercado' }

  expect(
    separarPorTipo({
      categorias: [casa, casaDeEntrada, mercado, { id: 4, nome: 'Bico' }],
      lancamentos: [lancar(1, 'entrada', 1), lancar(2, 'entrada', 4)],
      recorrencias: [repetir(1, 'entrada', 3)],
    }),
  ).toEqual({
    categorias: [
      casa,
      casaDeEntrada,
      mercado,
      { id: 4, tipo: 'entrada', nome: 'Bico' },
      { id: 5, tipo: 'entrada', nome: 'Mercado' },
    ],
    // A do outro tipo com o mesmo nome já existia, então é usada em vez de repetida.
    lancamentos: [lancar(1, 'entrada', 2), lancar(2, 'entrada', 4)],
    recorrencias: [repetir(1, 'entrada', 5)],
  })
})
