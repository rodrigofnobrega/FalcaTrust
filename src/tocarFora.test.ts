import { describe, expect, it } from 'vitest'
import { acertaOQueEstaAtras, toqueFecha } from './tocarFora'

const folha = { left: 0, right: 360, top: 200, bottom: 740 }
const fora = { clientX: 180, clientY: 50 }
const dentro = { clientX: 180, clientY: 400 }

describe('toqueFecha', () => {
  it('fecha quando o toque começa e termina fora', () => {
    expect(toqueFecha(fora, fora, folha, true)).toBe(true)
  })

  it('não fecha quando o toque é dentro, inclusive na borda', () => {
    expect(toqueFecha(dentro, dentro, folha, true)).toBe(false)
    expect(toqueFecha({ clientX: 0, clientY: 200 }, { clientX: 360, clientY: 740 }, folha, true)).toBe(false)
  })

  it('não fecha quando o arrasto atravessa a borda', () => {
    expect(toqueFecha(dentro, fora, folha, true)).toBe(false)
    expect(toqueFecha(fora, dentro, folha, true)).toBe(false)
  })

  const caixa = { left: 20, right: 340, top: 200, bottom: 500 }
  const aosLadosEAcima = [[10, 300], [350, 300], [180, 190]]
  const abaixo = { clientX: 180, clientY: 510 }

  it('na confirmação, fecha por qualquer lado', () => {
    for (const [clientX, clientY] of [...aosLadosEAcima, [abaixo.clientX, abaixo.clientY]]) {
      expect(toqueFecha({ clientX, clientY }, { clientX, clientY }, caixa, false)).toBe(true)
    }
  })

  it('na folha, não fecha no que está pintado abaixo da caixa', () => {
    expect(toqueFecha(abaixo, abaixo, caixa, true)).toBe(false)
    expect(toqueFecha(abaixo, fora, caixa, true)).toBe(false)
  })

  it('na folha, continua fechando aos lados e acima', () => {
    for (const [clientX, clientY] of aosLadosEAcima) {
      expect(toqueFecha({ clientX, clientY }, { clientX, clientY }, caixa, true)).toBe(true)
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
