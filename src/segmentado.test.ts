import { describe, expect, it } from 'vitest'
import { marcadorSob } from './segmentado'

describe('marcadorSob', () => {
  // Trilho de 320 px que começa em 23.
  const sob = (x: number, quantidade: number) => marcadorSob(x, 23, 320 / quantidade, quantidade)

  it.each([2, 3, 4])('centraliza o marcador em cada uma das %i opções', (quantidade) => {
    for (let indice = 0; indice < quantidade; indice++) {
      const centro = 23 + (320 / quantidade) * (indice + 0.5)
      expect(sob(centro, quantidade).indice).toBe(indice)
      expect(sob(centro, quantidade).posicao).toBeCloseTo(indice)
    }
  })

  it.each([2, 3, 4])('prende o marcador ao trilho com %i opções', (quantidade) => {
    expect(sob(-500, quantidade)).toEqual({ posicao: 0, indice: 0 })
    expect(sob(900, quantidade)).toEqual({ posicao: quantidade - 1, indice: quantidade - 1 })
  })

  it('segue o ponteiro entre duas opções e escolhe a mais próxima', () => {
    expect(sob(23 + 80 * 1.4, 4)).toEqual({ posicao: expect.closeTo(0.9), indice: 1 })
    expect(sob(23 + 80 * 1.9, 4).indice).toBe(1)
    expect(sob(23 + 80 * 2.1, 4).indice).toBe(2)
  })
})
