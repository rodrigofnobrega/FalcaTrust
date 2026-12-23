import { describe, expect, it } from 'vitest'
import { criouOuExcluiu, juntar, sentidoDaTroca, type Filho } from './animacao'

describe('sentidoDaTroca', () => {
  it('avança para as abas da direita e retrocede para as da esquerda', () => {
    expect(sentidoDaTroca('/', '/historico')).toBe(1)
    expect(sentidoDaTroca('/', '/ajustes')).toBe(1)
    expect(sentidoDaTroca('/ajustes', '/historico')).toBe(-1)
    expect(sentidoDaTroca('/historico', '/')).toBe(-1)
  })

  it('avança ao entrar em uma tela de Ajustes e retrocede ao sair dela', () => {
    expect(sentidoDaTroca('/ajustes', '/ajustes/categorias')).toBe(1)
    expect(sentidoDaTroca('/ajustes/recorrencias', '/ajustes')).toBe(-1)
    expect(sentidoDaTroca('/ajustes/categorias', '/')).toBe(-1)
  })
})

describe('criouOuExcluiu', () => {
  const lista = (...ids: number[]) => ids.map((id) => ({ id }))

  it('reconhece um item criado e um excluído', () => {
    expect(criouOuExcluiu(lista(1, 2), lista(3, 1, 2))).toBe(true)
    expect(criouOuExcluiu(lista(1, 2), lista(2))).toBe(true)
    expect(criouOuExcluiu(lista(), lista(1))).toBe(true)
  })

  it('ignora o carregamento, a edição e a mudança de ordem', () => {
    expect(criouOuExcluiu(undefined, lista(1, 2))).toBe(false)
    expect(criouOuExcluiu(lista(1, 2), lista(1, 2))).toBe(false)
    expect(criouOuExcluiu(lista(1, 2), lista(2, 1))).toBe(false)
  })

  it('não anima quando muitos mudam de uma vez', () => {
    expect(criouOuExcluiu(lista(1), lista(1, 2, 3, 4, 5, 6))).toBe(true)
    expect(criouOuExcluiu(lista(1), lista(1, 2, 3, 4, 5, 6, 7))).toBe(false)
  })
})

describe('juntar', () => {
  const elementos = (chaves: string) => [...chaves].map((key) => ({ key }))
  const inicio = (chaves: string) => juntar([], elementos(chaves), false)
  /** "a b+ c-": `+` entrou depois da primeira vez e `-` está saindo. */
  const descrever = (filhos: Filho<{ key: string }>[]) =>
    filhos.map(({ elemento, novo, saindo }) => elemento.key + (novo ? '+' : '') + (saindo ? '-' : '')).join(' ')

  it('não anima os da primeira vez', () => {
    expect(descrever(inicio('abc'))).toBe('a b c')
  })

  it('marca o que entra e segura no lugar o que sai', () => {
    expect(descrever(juntar(inicio('abc'), elementos('axc'), true))).toBe('a b- x+ c')
    expect(descrever(juntar(inicio('abc'), elementos('bc'), true))).toBe('a- b c')
    expect(descrever(juntar(inicio('abc'), [], true))).toBe('a- b- c-')
  })

  it('guarda o elemento como estava ao sair', () => {
    const [filho] = juntar([{ elemento: { key: 'erro', texto: 'Falta o valor' }, novo: true, saindo: false }], [], true)
    expect(filho.elemento.texto).toBe('Falta o valor')
  })

  it('traz de volta o que reaparece antes de terminar de sair', () => {
    const saindo = juntar(inicio('ab'), elementos('a'), true)
    expect(descrever(juntar(saindo, elementos('ab'), true))).toBe('a b+')
  })

  it('sem animar, troca na hora e só termina quem já estava saindo', () => {
    expect(descrever(juntar(inicio('abc'), elementos('axc'), false))).toBe('a x c')
    const saindo = juntar(inicio('abc'), elementos('ac'), true)
    expect(descrever(juntar(saindo, elementos('cd'), false))).toBe('b- c d')
  })
})
