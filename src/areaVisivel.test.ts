import { describe, expect, it } from 'vitest'
import { ajusteAoTeclado } from './areaVisivel'

const area = { height: 440, offsetTop: 0, scale: 1 }

describe('ajusteAoTeclado', () => {
  it('sobe o diálogo quando o teclado cobre a base da página', () => {
    expect(ajusteAoTeclado(740, area)).toEqual({
      top: '0px',
      bottom: 'calc(100% - 440px)',
      maxHeight: `${440 * 0.94}px`,
    })
  })

  it('acompanha a área visível que o navegador deslocou', () => {
    expect(ajusteAoTeclado(740, { ...area, offsetTop: 120 })).toMatchObject({
      top: '120px',
      bottom: 'calc(100% - 560px)',
    })
  })

  it('não compensa de novo quando a própria página foi redimensionada', () => {
    expect(ajusteAoTeclado(440, area)).toBeNull()
  })

  it('não mexe sem teclado, mesmo com fração de pixel', () => {
    expect(ajusteAoTeclado(740, { ...area, height: 739.5 })).toBeNull()
  })

  it('ignora o zoom de pinça', () => {
    expect(ajusteAoTeclado(740, { ...area, height: 370, scale: 2 })).toBeNull()
  })
})
