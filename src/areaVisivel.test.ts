import { describe, expect, it } from 'vitest'
import { ajusteAoTeclado, SEM_AJUSTE } from './areaVisivel'

const area = { height: 440, offsetTop: 0, scale: 1 }

describe('ajusteAoTeclado', () => {
  it('sobe o diálogo quando o teclado cobre a base da página', () => {
    expect(ajusteAoTeclado(740, area, false)).toEqual({
      top: '0px',
      bottom: 'calc(100% - 440px)',
      maxHeight: `${440 * 0.94}px`,
    })
  })

  it('acompanha a área visível que o navegador deslocou', () => {
    expect(ajusteAoTeclado(740, { ...area, offsetTop: 120 }, false)).toMatchObject({
      top: '120px',
      bottom: 'calc(100% - 560px)',
    })
  })

  it('não compensa de novo quando a própria página foi redimensionada', () => {
    expect(ajusteAoTeclado(440, area, false)).toBeNull()
  })

  it('não mexe sem teclado, mesmo com fração de pixel', () => {
    expect(ajusteAoTeclado(740, { ...area, height: 739.5 }, false)).toBeNull()
  })

  it('ignora o zoom de pinça', () => {
    expect(ajusteAoTeclado(740, { ...area, height: 370, scale: 2 }, false)).toBeNull()
  })

  it('na folha, troca a área segura pela margem das laterais enquanto o teclado está aberto', () => {
    expect(ajusteAoTeclado(740, area, true)).toMatchObject({ paddingBottom: '20px' })
  })

  it('estende a cor da folha até o fim da página, sem mudar a caixa que rola', () => {
    const folha = ajusteAoTeclado(740, area, true)
    expect(folha).toMatchObject({ bottom: 'calc(100% - 440px)', borderImage: expect.stringContaining('--color-fundo') })
  })

  it('não estica nem estreita a margem do diálogo centralizado', () => {
    const confirmacao = ajusteAoTeclado(740, area, false)
    expect(confirmacao).not.toHaveProperty('paddingBottom')
    expect(confirmacao).not.toHaveProperty('borderImage')
  })

  it('desfaz no fechamento tudo o que aplicou', () => {
    expect(Object.keys(SEM_AJUSTE)).toEqual(Object.keys(ajusteAoTeclado(740, area, true)!))
    expect(Object.values(SEM_AJUSTE).every((valor) => valor === '')).toBe(true)
  })
})
