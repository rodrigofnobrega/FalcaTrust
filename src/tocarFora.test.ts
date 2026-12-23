import { describe, expect, it } from 'vitest'
import { acertaOQueEstaAtras, toqueFecha } from './tocarFora'

const folha = { left: 0, right: 360, top: 200, bottom: 740 }
const fora = { clientX: 180, clientY: 50 }
const dentro = { clientX: 180, clientY: 400 }

describe('toqueFecha', () => {
  it('fecha quando o toque começa e termina fora', () => {
    expect(toqueFecha(fora, fora, folha)).toBe(true)
  })

  it('não fecha quando o toque é dentro, inclusive na borda', () => {
    expect(toqueFecha(dentro, dentro, folha)).toBe(false)
    expect(toqueFecha({ clientX: 0, clientY: 200 }, { clientX: 360, clientY: 740 }, folha)).toBe(false)
  })

  it('não fecha quando o arrasto atravessa a borda', () => {
    expect(toqueFecha(dentro, fora, folha)).toBe(false)
    expect(toqueFecha(fora, dentro, folha)).toBe(false)
  })

  it('reconhece o que está fora por qualquer lado', () => {
    const dialogo = { left: 20, right: 340, top: 200, bottom: 500 }
    for (const [clientX, clientY] of [[10, 300], [350, 300], [180, 190], [180, 510]]) {
      expect(toqueFecha({ clientX, clientY }, { clientX, clientY }, dialogo)).toBe(true)
    }
  })
})

describe('acertaOQueEstaAtras', () => {
  const dentroDoSuspenso = {} as Element
  const suspenso = { id: 'calendario', contains: (alvo: Element) => alvo === dentroDoSuspenso } as Element
  const botao = (seletorQueCasa: string) =>
    ({ closest: (seletor: string) => (seletor === seletorQueCasa ? {} : null) }) as Element

  it('vale para o que está fora do calendário', () => {
    expect(acertaOQueEstaAtras(suspenso, botao(''))).toBe(true)
  })

  it('não vale para o que está dentro dele', () => {
    expect(acertaOQueEstaAtras(suspenso, dentroDoSuspenso)).toBe(false)
  })

  it('não vale para o botão que o abre, que precisa continuar fechando', () => {
    expect(acertaOQueEstaAtras(suspenso, botao('[popovertarget="calendario"]'))).toBe(false)
  })
})
