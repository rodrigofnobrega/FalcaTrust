import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import * as z from 'zod/mini'
import { trocarTipo } from './categorias'
import type { Categoria, Tipo } from './db'
import {
  abrirRascunho,
  apagarRascunho,
  apagarTodosOsRascunhos,
  guardarRascunho,
  lerRascunho,
  type CamposDoRascunho,
} from './rascunhos'

interface Form {
  tipo: Tipo
  valor: number
  data: string
  categoriaId?: number
  descricao?: string
}

const CAMPOS: CamposDoRascunho<Form> = {
  tipo: z.enum(['entrada', 'saida']),
  valor: z.int().check(z.nonnegative()),
  data: z.iso.date(),
  categoriaId: z.nullable(z.int()),
  descricao: z.string(),
}
const categorias: Categoria[] = [
  { id: 1, tipo: 'saida', nome: 'Mercado' },
  { id: 3, tipo: 'entrada', nome: 'Salário' },
]
const novo = (data: string): Form => ({ tipo: 'saida', valor: 0, data })
const registro: Form = { tipo: 'saida', valor: 500, data: '2026-12-01', categoriaId: 1, descricao: 'Pão' }
const conferirCategoria = (form: Form) => trocarTipo(form, form.tipo, categorias)
const abrir = (chave: string, iniciais: Form) => abrirRascunho(chave, CAMPOS, iniciais, conferirCategoria)
const guardar = (chave: string, iniciais: Form, mudancas: Partial<Form>) =>
  guardarRascunho(chave, CAMPOS, iniciais, { ...iniciais, ...mudancas })

let itens: Map<string, string>

/** Como o `localStorage`, que lista as chaves como propriedades do objeto. */
function armazenamentoEmMemoria() {
  itens = new Map()
  const armazenamento: Record<string, unknown> = {}
  const metodos = {
    getItem: (chave: string) => itens.get(chave) ?? null,
    setItem(chave: string, valor: string) {
      itens.set(chave, valor)
      armazenamento[chave] = valor
    },
    removeItem(chave: string) {
      itens.delete(chave)
      delete armazenamento[chave]
    },
  }
  for (const [nome, metodo] of Object.entries(metodos)) Object.defineProperty(armazenamento, nome, { value: metodo })
  return armazenamento as unknown as Storage
}

beforeEach(() => vi.stubGlobal('localStorage', armazenamentoEmMemoria()))
afterEach(() => vi.unstubAllGlobals())

test('o que foi digitado volta ao abrir de novo', () => {
  const digitado = { valor: 1990, categoriaId: 1, descricao: 'Lanche', data: '2026-12-20' }
  guardar('a', novo('2026-12-22'), digitado)

  const aberto = abrir('a', novo('2026-12-22'))

  expect(aberto.valores).toEqual({ tipo: 'saida', ...digitado })
  expect(aberto.recuperado).toBe(true)
})

test('só guarda o que mudou, e a data intocada continua sendo a de hoje', () => {
  guardar('a', novo('2026-12-22'), { valor: 1990 })

  expect(JSON.parse(itens.get('falcatrust-rascunho-a')!)).toEqual({ valor: 1990 })
  expect(abrir('a', novo('2027-01-03')).valores.data).toBe('2027-01-03')
})

test('o que mudou no registro por fora não é desfeito', () => {
  guardar('a', registro, { descricao: 'Pão de queijo' })

  expect(abrir('a', { ...registro, valor: 900 }).valores).toEqual({ ...registro, valor: 900, descricao: 'Pão de queijo' })
})

test('quando tudo volta ao inicial, o rascunho some', () => {
  guardar('a', novo('2026-12-22'), { valor: 10 })
  guardar('a', novo('2026-12-22'), { valor: 0, descricao: '' })

  expect(itens.size).toBe(0)
})

test('o que foi esvaziado na edição continua vazio', () => {
  guardar('a', registro, { categoriaId: undefined, descricao: '' })

  const { valores, recuperado } = abrirRascunho('a', CAMPOS, registro)

  expect(valores.categoriaId).toBeUndefined()
  expect(valores.descricao).toBe('')
  expect(recuperado).toBe(true)
})

test('cada chave tem o próprio rascunho, e apagar um não mexe no outro', () => {
  guardar('lancamento-1', registro, { valor: 1 })
  guardar('lancamento-2', registro, { valor: 2 })

  apagarRascunho('lancamento-1')

  expect(abrir('lancamento-1', registro)).toMatchObject({ valores: registro, recuperado: false })
  expect(abrir('lancamento-2', registro).valores.valor).toBe(2)
})

test('descartar volta aos originais', () => {
  guardar('a', registro, { valor: 1 })

  expect(abrir('a', registro).originais).toEqual(registro)
})

test.each([
  ['excluída', 99],
  ['do outro tipo', 3],
])('categoria %s volta vazia', (_, categoriaId) => {
  guardar('a', novo('2026-12-22'), { valor: 1, categoriaId })

  const { valores } = abrir('a', novo('2026-12-22'))

  expect(valores).toMatchObject({ valor: 1 })
  expect(valores.categoriaId).toBeUndefined()
})

test('rascunho que não muda mais nada não é anunciado', () => {
  guardar('a', novo('2026-12-22'), { categoriaId: 99 })

  expect(abrir('a', novo('2026-12-22')).recuperado).toBe(false)
})

test('o que o formulário fixa não é apagado do rascunho compartilhado nem conta como recuperado', () => {
  const fixarEntrada = (form: Form): Form => ({ ...form, tipo: 'entrada' })
  guardar('a', novo('2026-12-22'), { tipo: 'entrada' })

  const aberto = abrirRascunho('a', CAMPOS, novo('2026-12-22'), fixarEntrada)

  expect(aberto.recuperado).toBe(false)
  expect(aberto.iniciais.tipo).toBe('saida')
})

test('campo inválido é ignorado e os demais valem', () => {
  itens.set('falcatrust-rascunho-a', '{"valor":-5,"data":"2026-02-30","tipo":"outro","descricao":"ok","id":7}')

  expect(lerRascunho('a', CAMPOS)).toEqual({ descricao: 'ok' })
})

test.each(['', 'nada', 'null', '5', '"x"', '[1]'])('conteúdo %j vale sem rascunho', (conteudo) => {
  itens.set('falcatrust-rascunho-a', conteudo)

  expect(lerRascunho('a', CAMPOS)).toEqual({})
})

test('apaga todos os rascunhos e nada mais', () => {
  localStorage.setItem('falcatrust-tema', 'escuro')
  guardar('a', registro, { valor: 1 })
  guardar('b', registro, { valor: 2 })

  apagarTodosOsRascunhos()

  expect([...itens.keys()]).toEqual(['falcatrust-tema'])
})

describe('sem armazenamento', () => {
  const falhar = () => {
    throw new Error('bloqueado')
  }

  test('bloqueado não lança nada', () => {
    vi.stubGlobal('localStorage', { getItem: falhar, setItem: falhar, removeItem: falhar })

    expect(() => guardar('a', registro, { valor: 1 })).not.toThrow()
    expect(() => apagarRascunho('a')).not.toThrow()
    expect(() => apagarTodosOsRascunhos()).not.toThrow()
    expect(abrir('a', registro)).toMatchObject({ valores: registro, recuperado: false })
  })

  test('cheio não deixa para trás o rascunho antigo', () => {
    guardar('a', registro, { valor: 1 })
    const { getItem, removeItem } = localStorage
    vi.stubGlobal('localStorage', { getItem, removeItem, setItem: falhar })

    guardar('a', registro, { valor: 2 })

    expect(itens.size).toBe(0)
  })
})
