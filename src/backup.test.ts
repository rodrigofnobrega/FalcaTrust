import { afterEach, describe, expect, test, vi } from 'vitest'
import { importarDados, lerArquivo, montarArquivo, type Dados } from './backup'
import { db } from './db'

const dados: Dados = {
  categorias: [
    { id: 2, tipo: 'saida', nome: 'Mercado' },
    { id: 7, tipo: 'saida', nome: 'Saúde' },
    { id: 9, tipo: 'saida', nome: 'Saude' },
    { id: 10, tipo: 'saida', nome: '🛒' },
    { id: 11, tipo: 'entrada', nome: 'x'.repeat(30) },
    { id: 12, tipo: 'entrada', nome: 'Mercado' },
  ],
  lancamentos: [
    { id: 3, tipo: 'saida', valor: 1, data: '2028-02-29', categoriaId: 7, descricao: 'Só um "lanchinho" \\ 🍕' },
    { id: 12, tipo: 'entrada', valor: 99_999_999_999, data: '1999-12-31', categoriaId: 12 },
    { id: 13, tipo: 'saida', valor: 1990, data: '9999-12-31', categoriaId: 2, descricao: 'x'.repeat(60) },
  ],
  recorrencias: [
    { id: 3, tipo: 'saida', valor: 145000, categoriaId: 2, descricao: 'Aluguel', diaDoMes: 31, ultimaDataGerada: '2026-11-30' },
    { id: 4, tipo: 'entrada', valor: 300000, categoriaId: 11, diaDoMes: 1, ultimaDataGerada: '2027-02-05' },
  ],
  ajusteDoSaldo: { mes: '2026-12', valor: -26435 },
}

// Fora de uso, para que mudar o id não quebre também um vínculo.
const semUso = dados.categorias[2]
const [lancamento] = dados.lancamentos
const [recorrencia] = dados.recorrencias

/** O que `dados` era antes de as categorias terem tipo: "Mercado" valia para os dois. */
const versao1 = {
  app: 'FalcaTrust',
  versao: 1,
  exportadoEm: '2026-12-22',
  categorias: [
    { id: 2, nome: 'Mercado' },
    { id: 7, nome: 'Saúde' },
    { id: 9, nome: 'Saude' },
    { id: 10, nome: '🛒' },
    { id: 11, nome: 'x'.repeat(30) },
  ],
  lancamentos: dados.lancamentos.map((registro) => ({ ...registro, categoriaId: registro.id === 12 ? 2 : registro.categoriaId })),
  recorrencias: dados.recorrencias,
  ajusteDoSaldo: dados.ajusteDoSaldo,
}

const versao2 = JSON.parse(montarArquivo(dados, '2026-12-22'))

const recusado = { erro: expect.stringMatching(/não é um backup.*Nada foi alterado/) }

test('o arquivo diz de que app é, a versão do formato e a data', () => {
  expect(versao2).toEqual({ app: 'FalcaTrust', versao: 2, exportadoEm: '2026-12-22', ...dados })
})

test('exportar e importar devolve os mesmos dados, com ids e vínculos', () => {
  expect(lerArquivo(montarArquivo(dados, '2026-12-22'))).toEqual({ dados })
})

test('um backup da versão 1 é convertido, e cada registro fica com a categoria do seu tipo', () => {
  expect(lerArquivo(JSON.stringify(versao1))).toStrictEqual({ dados })
})

test('na versão 1, ignora um tipo que a categoria não deveria ter', () => {
  const categorias = versao1.categorias.map((registro) => ({ ...registro, tipo: 'entrada' }))
  expect(lerArquivo(JSON.stringify({ ...versao1, categorias }))).toStrictEqual({ dados })
})

test('o backup da versão 1 convertido pode ser exportado e importado de novo', () => {
  const importado = lerArquivo(JSON.stringify(versao1)) as { dados: Dados }
  expect(lerArquivo(montarArquivo(importado.dados, '2026-12-22'))).toEqual({ dados })
})

test.each([undefined, null, '', 'saída', 'todos'])('na versão 2, recusa a categoria com o tipo %j', (tipo) => {
  const categorias = [...dados.categorias.filter((outra) => outra !== semUso), { ...semUso, tipo }]
  expect(lerArquivo(JSON.stringify({ ...versao2, categorias }))).toEqual(recusado)
})

test.each([
  ['lançamento', { lancamentos: [{ ...lancamento, categoriaId: 11 }] }],
  ['lançamento', { lancamentos: [{ ...lancamento, tipo: 'entrada' }] }],
  ['recorrência', { recorrencias: [{ ...recorrencia, categoriaId: 12 }] }],
  ['recorrência', { recorrencias: [{ ...recorrencia, tipo: 'entrada' }] }],
])('na versão 2, recusa %s com categoria do outro tipo: %j', (_, mudanca) => {
  expect(lerArquivo(JSON.stringify({ ...versao2, ...mudanca }))).toEqual(recusado)
})

test('um aparelho sem nada também pode ser exportado e importado', () => {
  const vazio: Dados = { categorias: [], lancamentos: [], recorrencias: [] }
  expect(lerArquivo(montarArquivo(vazio, '2026-12-22'))).toEqual({ dados: vazio })
})

test('sem descrição, o registro volta sem o campo', () => {
  const semDescricao = { ...dados, lancamentos: [{ ...lancamento, descricao: undefined }] }
  expect(lerArquivo(montarArquivo(semDescricao, '2026-12-22'))).toEqual({ dados: semDescricao })
})

test.each([
  ['vazio', ''],
  ['com JSON quebrado', montarArquivo(dados, '2026-12-22').slice(0, -1)],
  ['binário', '\u0089PNG\r\n\u001a\n\u0000\ufffd'],
  ['com JSON que não é um objeto', 'null'],
  ['com uma lista', '[]'],
  ['com um objeto qualquer', '{}'],
])('recusa um arquivo %s', (_, conteudo) => {
  expect(lerArquivo(conteudo)).toEqual(recusado)
})

test.each([0, 1, -1, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER])('aceita o ajuste de saldo %i', (valor) => {
  const comAjuste = { ...dados, ajusteDoSaldo: { mes: '2027-01', valor } }
  expect(lerArquivo(montarArquivo(comAjuste, '2026-12-22'))).toEqual({ dados: comAjuste })
})

const movimentosInvalidos = [
  { id: 0 },
  { id: '3' },
  { tipo: undefined },
  { tipo: 'saída' },
  { valor: undefined },
  { valor: 0 },
  { valor: -1990 },
  { valor: 19.9 },
  { valor: '1990' },
  { valor: null },
  { valor: Number.MAX_SAFE_INTEGER + 1 },
  { categoriaId: undefined },
  { categoriaId: 99 },
  { categoriaId: '7' },
  { descricao: null },
  { descricao: '' },
  { descricao: ' Aluguel' },
  { descricao: 5 },
]

describe.each([
  ['1', versao1],
  ['2', versao2],
])('na versão %s', (_, valido) => {
  test('descarta os campos que não conhece', () => {
    const comExtras = {
      ...valido,
      extra: 1,
      categorias: valido.categorias.map((registro: object) => ({ ...registro, extra: 1 })),
      lancamentos: valido.lancamentos.map((registro: object) => ({ ...registro, extra: 1 })),
      recorrencias: valido.recorrencias.map((registro: object) => ({ ...registro, extra: 1 })),
      ajusteDoSaldo: { ...valido.ajusteDoSaldo, extra: 1 },
    }
    expect(lerArquivo(JSON.stringify(comExtras))).toStrictEqual({ dados })
  })

  test.each([
    ['de outro app', { app: 'Outro' }],
    ['de outro app em versão mais nova', { app: 'Outro', versao: 3 }],
    ['sem versão', { versao: undefined }],
    ['com versão zero', { versao: 0 }],
    ['com versão em texto', { versao: '1' }],
    ['com versão quebrada', { versao: 1.5 }],
    ['sem a data', { exportadoEm: undefined }],
    ['sem categorias', { categorias: undefined }],
    ['sem lançamentos', { lancamentos: undefined }],
    ['sem recorrências', { recorrencias: undefined }],
    ['com um objeto no lugar da lista', { lancamentos: {} }],
    ['com um registro nulo', { lancamentos: [null] }],
  ])('recusa um backup %s', (_, mudanca) => {
    expect(lerArquivo(JSON.stringify({ ...valido, ...mudanca }))).toEqual(recusado)
  })

  test.each([
    { id: undefined },
    { id: 0 },
    { id: -1 },
    { id: 1.5 },
    { id: '2' },
    { id: Number.MAX_SAFE_INTEGER },
    { nome: undefined },
    { nome: '' },
    { nome: ' ' },
    { nome: ' Lazer' },
    { nome: 'Lazer\n' },
    { nome: 5 },
  ])('recusa a categoria com %j', (mudanca) => {
    const categorias = [...valido.categorias.filter(({ id }: { id: number }) => id !== semUso.id), { ...semUso, ...mudanca }]
    expect(lerArquivo(JSON.stringify({ ...valido, categorias }))).toEqual(recusado)
  })

  test.each(['Mercado', 'mercado', 'SAÚDE', 'Sau\u0301de'])('recusa a categoria "%s" por repetir o nome', (nome) => {
    const categorias = [...valido.categorias, { id: 50, tipo: 'saida', nome }]
    expect(lerArquivo(JSON.stringify({ ...valido, categorias }))).toEqual(recusado)
  })

  test.each([
    ...movimentosInvalidos,
    { data: undefined },
    { data: '' },
    { data: '2026-02-30' },
    { data: '2027-02-29' },
    { data: '2026-13-01' },
    { data: '2026-2-3' },
    { data: '22/12/2026' },
    { data: '2026-12-22T10:00:00Z' },
    { data: 20261222 },
  ])('recusa o lançamento com %j', (mudanca) => {
    const lancamentos = [...valido.lancamentos.slice(1), { ...lancamento, ...mudanca }]
    expect(lerArquivo(JSON.stringify({ ...valido, lancamentos }))).toEqual(recusado)
  })

  test.each([
    ...movimentosInvalidos,
    { diaDoMes: undefined },
    { diaDoMes: 0 },
    { diaDoMes: 32 },
    { diaDoMes: 1.5 },
    { diaDoMes: '5' },
    { ultimaDataGerada: undefined },
    { ultimaDataGerada: '' },
    { ultimaDataGerada: '2026-02-30' },
    { ultimaDataGerada: '9999-12-31' },
  ])('recusa a recorrência com %j', (mudanca) => {
    const recorrencias = [...valido.recorrencias.slice(1), { ...recorrencia, ...mudanca }]
    expect(lerArquivo(JSON.stringify({ ...valido, recorrencias }))).toEqual(recusado)
  })

  test.each([
    ['categorias', { id: 2, tipo: 'saida', nome: 'Outra' }],
    ['lancamentos', lancamento],
    ['recorrencias', recorrencia],
  ])('recusa id repetido em %s', (lista, repetido) => {
    expect(lerArquivo(JSON.stringify({ ...valido, [lista]: [...valido[lista], repetido] }))).toEqual(recusado)
  })

  test('um backup de antes do saldo continua valendo e não traz ajuste', () => {
    const antigo = { ...valido, ajusteDoSaldo: undefined }
    expect(JSON.stringify(antigo)).not.toMatch(/ajusteDoSaldo/)
    expect(lerArquivo(JSON.stringify(antigo))).toEqual({ dados: { ...dados, ajusteDoSaldo: undefined } })
  })

  test.each([
    { mes: undefined },
    { mes: '' },
    { mes: '2026-00' },
    { mes: '2026-13' },
    { mes: '2026-1' },
    { mes: '2026-12-01' },
    { mes: '12/2026' },
    { mes: '2026-12\n' },
    { mes: 202612 },
    { valor: undefined },
    { valor: null },
    { valor: 19.9 },
    { valor: '1990' },
    { valor: Number.MAX_SAFE_INTEGER + 1 },
    { valor: Number.MIN_SAFE_INTEGER - 1 },
  ])('recusa o ajuste de saldo com %j', (mudanca) => {
    const ajusteDoSaldo = { ...dados.ajusteDoSaldo, ...mudanca }
    expect(lerArquivo(JSON.stringify({ ...valido, ajusteDoSaldo }))).toEqual(recusado)
  })

  test.each([null, [], {}, 500])('recusa %j no lugar do ajuste de saldo', (ajusteDoSaldo) => {
    expect(lerArquivo(JSON.stringify({ ...valido, ajusteDoSaldo }))).toEqual(recusado)
  })
})

test('em versão mais nova, orienta a atualizar o app, mesmo que o resto tenha mudado', () => {
  expect(lerArquivo(JSON.stringify({ app: 'FalcaTrust', versao: 3, contas: [] }))).toEqual({
    erro: expect.stringMatching(/versão mais nova.*Nada foi alterado.*atualizar/),
  })
})

describe('rascunhos ao importar', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function comRascunho() {
    const removeItem = vi.fn()
    vi.stubGlobal('localStorage', { 'falcatrust-rascunho-saldo': '{}', removeItem })
    // Só existe no navegador.
    vi.stubGlobal('reportError', vi.fn())
    return removeItem
  }

  test('são apagados depois que a importação dá certo', async () => {
    const removeItem = comRascunho()
    vi.spyOn(db, 'transaction').mockResolvedValue(undefined as never)

    await importarDados(dados)

    expect(removeItem).toHaveBeenCalledWith('falcatrust-rascunho-saldo')
  })

  test('continuam quando a gravação falha', async () => {
    const removeItem = comRascunho()
    vi.spyOn(db, 'transaction').mockRejectedValue(new Error('sem espaço'))

    await expect(importarDados(dados)).rejects.toThrow('sem espaço')

    expect(removeItem).not.toHaveBeenCalled()
  })
})
