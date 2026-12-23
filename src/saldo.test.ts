import { describe, expect, test } from 'vitest'
import type { Lancamento, Recorrencia, Tipo } from './db'
import { gerarVencidos } from './recorrencias'
import { ajustePara, contaEm } from './saldo'

const lancar = (data: string, tipo: Tipo, valor: number): Lancamento => ({ id: 1, tipo, valor, data, categoriaId: 1 })

const salario: Recorrencia = {
  id: 1,
  tipo: 'entrada',
  valor: 300000,
  categoriaId: 1,
  diaDoMes: 1,
  ultimaDataGerada: '2026-12-01',
}

/** Os lançamentos de antes, mais os que o app gera quando é aberto na data. */
function abrirEm(dataDeHoje: string, lancamentos: Lancamento[], recorrencia: Recorrencia): Lancamento[] {
  return [...lancamentos, ...gerarVencidos(recorrencia, dataDeHoje).lancamentos.map((novo) => ({ id: 2, ...novo }))]
}

describe('no mês atual', () => {
  const lancamentos = [
    lancar('2026-11-30', 'entrada', 999),
    lancar('2026-12-01', 'entrada', 500000),
    lancar('2026-12-22', 'saida', 20000),
    lancar('2026-12-23', 'saida', 7000),
    lancar('2027-01-01', 'entrada', 888),
  ]

  test('sem nada informado, é o que entrou menos o que saiu do dia 1º até hoje', () => {
    expect(contaEm('2026-12-22', lancamentos)).toEqual({ saldo: 480000, informada: false })
    expect(contaEm('2026-12-22', [])).toEqual({ saldo: 0, informada: false })
  })

  test('um lançamento de data futura só conta quando o dia chega', () => {
    expect(contaEm('2026-12-21', lancamentos).saldo).toBe(500000)
    expect(contaEm('2026-12-22', lancamentos).saldo).toBe(480000)
    expect(contaEm('2026-12-23', lancamentos).saldo).toBe(473000)
  })

  test.each([431827, 0, -26435])('informar %i faz o saldo ser esse, e dá para corrigir depois', (informado) => {
    const ajuste = ajustePara(informado, '2026-12-22', lancamentos)
    expect(contaEm('2026-12-22', lancamentos, ajuste)).toEqual({ saldo: informado, informada: true })

    const corrigido = ajustePara(100, '2026-12-22', lancamentos)
    expect(contaEm('2026-12-22', lancamentos, corrigido)).toEqual({ saldo: 100, informada: true })
  })

  test('criar, editar ou excluir um lançamento do mês depois de informar muda o saldo', () => {
    const ajuste = ajustePara(100000, '2026-12-22', lancamentos)
    const saldoCom = (novos: Lancamento[]) => contaEm('2026-12-22', novos, ajuste).saldo
    const [antigo, entrada, saida, futuro] = lancamentos

    expect(saldoCom([...lancamentos, lancar('2026-12-10', 'saida', 3000)])).toBe(97000)
    expect(saldoCom([antigo, entrada, { ...saida, valor: 5000 }, futuro])).toBe(115000)
    expect(saldoCom([antigo, entrada, futuro])).toBe(120000)
    expect(saldoCom([entrada, saida, { ...futuro, valor: 1 }])).toBe(100000)
  })
})

describe.each([
  ['de mês', '2027-01-31', '2027-02-01'],
  ['de ano', '2026-12-31', '2027-01-01'],
  ['de fevereiro bissexto', '2028-02-29', '2028-03-01'],
])('na virada %s', (_, ultimoDia, primeiroDia) => {
  const lancamentos = [lancar(ultimoDia, 'saida', 5000)]
  const recorrente = { ...salario, ultimaDataGerada: `${ultimoDia.slice(0, 7)}-01` }

  test.each([35000, -35000])('com %i na conta e sem recorrência no dia 1º, volta a zero', (informado) => {
    const ajuste = ajustePara(informado, ultimoDia, lancamentos)
    expect(contaEm(ultimoDia, lancamentos, ajuste).saldo).toBe(informado)
    expect(contaEm(primeiroDia, lancamentos, ajuste)).toEqual({ saldo: 0, informada: false })
  })

  test.each([35000, -35000])('com %i na conta e salário no dia 1º, começa com o valor do salário', (informado) => {
    const ajuste = ajustePara(informado, ultimoDia, lancamentos)
    expect(contaEm(ultimoDia, abrirEm(ultimoDia, lancamentos, recorrente), ajuste).saldo).toBe(informado)
    expect(contaEm(primeiroDia, abrirEm(primeiroDia, lancamentos, recorrente), ajuste)).toEqual({
      saldo: 300000,
      informada: false,
    })
  })

  test('com uma saída recorrente no dia 1º, começa devendo', () => {
    const aluguel: Recorrencia = { ...recorrente, tipo: 'saida', valor: 145000 }
    const ajuste = ajustePara(35000, ultimoDia, lancamentos)
    expect(contaEm(primeiroDia, abrirEm(primeiroDia, lancamentos, aluguel), ajuste).saldo).toBe(-145000)
  })
})

test('depois de meses fechado, só conta o que é do mês em que o app foi aberto', () => {
  const dezembro = [lancar('2026-12-10', 'saida', 5000)]
  const ajuste = ajustePara(35000, '2026-12-22', dezembro)

  const comSalario = abrirEm('2027-03-15', dezembro, salario)
  expect(comSalario.map(({ data }) => data)).toEqual(['2026-12-10', '2027-01-01', '2027-02-01', '2027-03-01'])
  expect(contaEm('2027-03-15', comSalario, ajuste).saldo).toBe(300000)
  expect(contaEm('2027-03-15', dezembro, ajuste).saldo).toBe(0)
})

test('o ajuste de um mês não vale no mesmo mês de outro ano', () => {
  const ajuste = ajustePara(35000, '2026-12-22', [])
  expect(contaEm('2027-12-22', [], ajuste)).toEqual({ saldo: 0, informada: false })
})
