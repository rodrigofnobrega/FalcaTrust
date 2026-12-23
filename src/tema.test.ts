import { afterEach, expect, test, vi } from 'vitest'
import html from '../index.html?raw'
import { escolherTema, lerTema, temaValido } from './tema'

const BRANCO = '#ffffff'
const ESCURO = '#151017'
const scriptDoHead = html.match(/<script>([\s\S]*?)<\/script>/)![1]

afterEach(() => vi.unstubAllGlobals())

/** Roda o script do <head> como o navegador faria na abertura. */
function abrir(armazenamento: Pick<Storage, 'getItem'>) {
  const dataset: { tema?: string } = {}
  const metas = [
    { media: '(prefers-color-scheme: light)', content: BRANCO },
    { media: '(prefers-color-scheme: dark)', content: ESCURO },
  ]
  const documento = { documentElement: { dataset }, querySelectorAll: () => metas }
  const janela = {} as Window
  new Function('window', 'document', 'localStorage', scriptDoHead)(janela, documento, armazenamento)
  return { janela, estado: () => [dataset.tema, ...metas.map((meta) => meta.content)] }
}

function armazenamentoEmMemoria() {
  const itens = new Map<string, string>()
  return {
    getItem: (chave: string) => itens.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void itens.set(chave, valor),
  }
}

test('valor ausente ou inválido vale Sistema', () => {
  expect([null, undefined, '', 'azul', 'Claro'].map(temaValido)).toEqual(Array(5).fill('sistema'))
  expect(['claro', 'escuro', 'sistema'].map(temaValido)).toEqual(['claro', 'escuro', 'sistema'])
})

test.each([
  ['claro', ['claro', BRANCO, BRANCO]],
  ['escuro', ['escuro', ESCURO, ESCURO]],
  ['sistema', [undefined, BRANCO, ESCURO]],
] as const)('a escolha "%s" é a mesma na hora e ao reabrir', (tema, esperado) => {
  const armazenamento = armazenamentoEmMemoria()
  const aberto = abrir(armazenamento)
  vi.stubGlobal('window', aberto.janela)
  vi.stubGlobal('localStorage', armazenamento)

  escolherTema('escuro')
  escolherTema(tema)

  expect(aberto.estado()).toEqual(esperado)
  expect(lerTema()).toBe(tema)
  expect(abrir(armazenamento).estado()).toEqual(esperado)
})

test('armazenamento bloqueado vale Sistema e não impede a escolha', () => {
  const bloquear = () => {
    throw new Error('bloqueado')
  }
  const armazenamento = { getItem: bloquear, setItem: bloquear }
  const aberto = abrir(armazenamento)
  vi.stubGlobal('window', aberto.janela)
  vi.stubGlobal('localStorage', armazenamento)

  expect(aberto.estado()).toEqual([undefined, BRANCO, ESCURO])
  expect(lerTema()).toBe('sistema')

  escolherTema('escuro')

  expect(aberto.estado()).toEqual(['escuro', ESCURO, ESCURO])
})
