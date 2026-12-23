/**
 * Onde o marcador fica com o centro sob o ponteiro, preso ao trilho.
 * A posição é medida em opções, a partir da primeira, e o índice é o da opção mais próxima.
 */
export function marcadorSob(x: number, inicio: number, larguraDaOpcao: number, quantidade: number) {
  const centrada = (x - inicio) / larguraDaOpcao - 0.5
  const posicao = Math.min(Math.max(centrada, 0), quantidade - 1)
  return { posicao, indice: Math.round(posicao) }
}
