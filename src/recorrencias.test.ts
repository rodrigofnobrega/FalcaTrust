import { expect, test } from 'vitest'
import type { Recorrencia } from './db'
import { antesDoPrimeiro, avisoDeMesCurto, gerarVencidos, primeiroLancamento } from './recorrencias'

const aluguel: Recorrencia = {
  id: 1,
  tipo: 'saida',
  valor: 145000,
  categoriaId: 2,
  descricao: 'Aluguel',
  diaDoMes: 5,
  ultimaDataGerada: '2026-11-05',
}

function datas(recorrencia: Recorrencia, hoje: string): string[] {
  return gerarVencidos(recorrencia, hoje).lancamentos.map(({ data }) => data)
}

test('gera um lançamento comum, com os dados da recorrência', () => {
  expect(gerarVencidos(aluguel, '2026-12-22')).toEqual({
    lancamentos: [{ tipo: 'saida', valor: 145000, categoriaId: 2, descricao: 'Aluguel', data: '2026-12-05' }],
    ultimaDataGerada: '2026-12-05',
  })
})

test('hoje já conta como vencido, mas amanhã não', () => {
  expect(datas(aluguel, '2026-12-05')).toEqual(['2026-12-05'])
  expect(datas(aluguel, '2026-12-04')).toEqual([])
})

test('gera todos os meses em que o app ficou fechado, inclusive na virada do ano', () => {
  expect(datas(aluguel, '2027-02-10')).toEqual(['2026-12-05', '2027-01-05', '2027-02-05'])
})

test('não gera de novo o que já foi gerado, mesmo que o lançamento tenha sido excluído', () => {
  const { ultimaDataGerada } = gerarVencidos(aluguel, '2027-02-10')
  const depois = { ...aluguel, ultimaDataGerada }

  expect(gerarVencidos(depois, '2027-02-10')).toEqual({ lancamentos: [], ultimaDataGerada: '2027-02-05' })
  expect(datas(depois, '2027-03-05')).toEqual(['2027-03-05'])
})

test('o dia 31 cai no último dia dos meses mais curtos e volta ao 31 nos longos', () => {
  const academia = { ...aluguel, diaDoMes: 31, ultimaDataGerada: '2026-12-31' }
  expect(datas(academia, '2027-05-31')).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31'])
})

test('volta ao dia 31 mesmo quando o último gerado foi no dia 28', () => {
  expect(datas({ ...aluguel, diaDoMes: 31, ultimaDataGerada: '2027-02-28' }, '2027-03-31')).toEqual(['2027-03-31'])
})

test('em ano bissexto, fevereiro vai até o dia 29', () => {
  expect(datas({ ...aluguel, diaDoMes: 30, ultimaDataGerada: '2028-01-30' }, '2028-03-01')).toEqual(['2028-02-29'])
})

test('com a data do cadastro no futuro, só gera a partir do mês seguinte a ela', () => {
  const futura = { ...aluguel, ultimaDataGerada: '2027-02-05' }
  expect(gerarVencidos(futura, '2026-12-22')).toEqual({ lancamentos: [], ultimaDataGerada: '2027-02-05' })
  expect(datas(futura, '2027-03-05')).toEqual(['2027-03-05'])
})

test.each([
  ['adiantar', 1, '2027-01-01'],
  ['adiar', 28, '2027-01-28'],
])('%s o dia não repete nem pula um mês', (_, diaDoMes, proxima) => {
  const editada = { ...aluguel, diaDoMes, ultimaDataGerada: '2026-12-05' }
  expect(datas(editada, '2026-12-31')).toEqual([])
  expect(datas(editada, '2027-01-31')).toEqual([proxima])
})

test('a edição vale para os próximos lançamentos', () => {
  const editada: Recorrencia = { ...aluguel, tipo: 'entrada', valor: 1, categoriaId: 3, descricao: undefined }
  expect(gerarVencidos(editada, '2026-12-22').lancamentos).toEqual([
    { tipo: 'entrada', valor: 1, categoriaId: 3, descricao: undefined, data: '2026-12-05' },
  ])
})

test('só avisa do mês mais curto quando o dia falta em algum mês', () => {
  expect(avisoDeMesCurto(28)).toBe('')
  expect(avisoDeMesCurto(29)).toMatch(/último dia/)
})

test.each([
  ['o dia é hoje', 22, '2026-12-22', '2026-12-22'],
  ['o dia ainda vem', 28, '2026-12-22', '2026-12-28'],
  ['o dia já passou, na virada do ano', 5, '2026-12-22', '2027-01-05'],
  ['o dia ainda vem, em janeiro', 5, '2027-01-02', '2027-01-05'],
  ['o 31 em mês de 30', 31, '2027-04-29', '2027-04-30'],
  ['o 31 é hoje no último dia de um mês de 30', 31, '2027-04-30', '2027-04-30'],
  ['o 30 já passou no dia 31', 30, '2027-01-31', '2027-02-28'],
  ['o 31 em fevereiro comum', 31, '2027-02-10', '2027-02-28'],
  ['o 29 é hoje no fim de fevereiro comum', 29, '2027-02-28', '2027-02-28'],
  ['o 31 em fevereiro bissexto', 31, '2028-02-28', '2028-02-29'],
  ['o 29 é hoje em fevereiro bissexto', 29, '2028-02-29', '2028-02-29'],
  ['o 28 já passou em fevereiro bissexto', 28, '2028-02-29', '2028-03-28'],
  ['o dia 1 no último dia do ano', 1, '2026-12-31', '2027-01-01'],
])('primeiro lançamento: %s', (_, diaDoMes, hoje, primeiro) => {
  const nova = { ...aluguel, diaDoMes, ultimaDataGerada: antesDoPrimeiro(diaDoMes, hoje) }

  expect(primeiroLancamento(diaDoMes, hoje)).toBe(primeiro)
  expect(datas(nova, hoje)).toEqual(primeiro === hoje ? [hoje] : [])
  expect(datas(nova, primeiro)).toEqual([primeiro])
})
