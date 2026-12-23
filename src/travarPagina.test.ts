import { afterEach, describe, expect, it, vi } from 'vitest'
import { seguraGesto, travarPagina, type Caixa, type Gesto } from './travarPagina'

const subir: Gesto = { dx: 0, dy: -40, dedos: 1, escala: 1, noFundo: false, emCampo: false }
const descer: Gesto = { ...subir, dy: 40 }

const caixa = (scrollTop: number, scrollHeight = 900, overflowY = 'auto'): Caixa => ({
  overflowY,
  scrollTop,
  scrollHeight,
  clientHeight: 600,
})

describe('seguraGesto', () => {
  it('segura o arrasto no fundo, mesmo com a folha tendo o que rolar', () => {
    expect(seguraGesto({ ...subir, noFundo: true }, [caixa(100)])).toBe(true)
  })

  it('segura o arrasto em folha sem conteúdo para rolar', () => {
    expect(seguraGesto(subir, [caixa(0, 600)])).toBe(true)
    expect(seguraGesto(descer, [caixa(0, 600)])).toBe(true)
  })

  it('deixa rolar a folha, e segura quando ela chega ao começo ou ao fim', () => {
    expect(seguraGesto(subir, [caixa(0)])).toBe(false)
    expect(seguraGesto(descer, [caixa(100)])).toBe(false)
    expect(seguraGesto(descer, [caixa(0)])).toBe(true)
    expect(seguraGesto(subir, [caixa(299.5)])).toBe(true)
  })

  it('deixa rolar quando quem tem conteúdo é um dos elementos de dentro, ou um de fora dele', () => {
    expect(seguraGesto(subir, [caixa(0, 600), caixa(0)])).toBe(false)
  })

  it('ignora conteúdo cortado que não rola', () => {
    expect(seguraGesto(subir, [caixa(0, 900, 'visible')])).toBe(true)
  })

  it('não atrapalha a pinça, a tela ampliada nem o toque parado', () => {
    expect(seguraGesto({ ...subir, dedos: 2, noFundo: true }, [])).toBe(false)
    expect(seguraGesto({ ...subir, escala: 2, noFundo: true }, [])).toBe(false)
    expect(seguraGesto({ ...subir, dy: 0 }, [])).toBe(false)
  })

  it('deixa o texto do campo deslizar para o lado, mas não arrastar a página para cima', () => {
    expect(seguraGesto({ ...subir, dx: 90, emCampo: true }, [])).toBe(false)
    expect(seguraGesto({ ...subir, emCampo: true }, [])).toBe(true)
  })
})

describe('travarPagina', () => {
  afterEach(() => vi.unstubAllGlobals())

  function montar() {
    const style = { overflow: '', paddingRight: '' }
    const janela = { innerWidth: 375, scrollX: 0, scrollY: 600, scrollTo: vi.fn() }
    vi.stubGlobal('window', janela)
    vi.stubGlobal('document', {
      documentElement: { style, clientWidth: 360 },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
    return { style, janela }
  }

  const novoDialogo = () => new EventTarget() as HTMLDialogElement

  it('só destrava quando o último diálogo fecha, e devolve a página ao lugar', () => {
    const { style, janela } = montar()
    const folha = novoDialogo()
    const confirmacao = novoDialogo()
    const limpar = [travarPagina(folha), travarPagina(confirmacao)]
    expect(style).toEqual({ overflow: 'hidden', paddingRight: '15px' })

    confirmacao.dispatchEvent(new Event('close'))
    expect(style.overflow).toBe('hidden')

    folha.dispatchEvent(new Event('close'))
    expect(style).toEqual({ overflow: '', paddingRight: '' })
    expect(janela.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 600)
    limpar.forEach((soltar) => soltar())
  })

  it('não rola a tela seguinte quando o voltar do navegador fecha o diálogo e troca de tela', () => {
    const { style, janela } = montar()
    const folha = novoDialogo()
    const limpar = travarPagina(folha)
    Object.assign(document, { URL: 'http://localhost/#/ajustes' })

    folha.dispatchEvent(new Event('close'))
    expect(style.overflow).toBe('')
    expect(janela.scrollTo).not.toHaveBeenCalled()
    limpar()
  })

  it('destrava o diálogo desmontado sem close(), sem mexer na rolagem da tela seguinte', () => {
    const { style, janela } = montar()
    travarPagina(novoDialogo())()
    expect(style.overflow).toBe('')
    expect(janela.scrollTo).not.toHaveBeenCalled()
  })
})
