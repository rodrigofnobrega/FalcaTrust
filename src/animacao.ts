/** Na ordem das abas. As telas dentro de Ajustes vêm depois dela, para entrar nelas avançar e voltar retroceder. */
const TELAS = ['/', '/historico', '/ajustes', '/ajustes/categorias', '/ajustes/recorrencias']

/** Acima disso, a mudança veio de uma recorrência antiga ou de um backup, e animar tudo travaria a tela. */
const MAXIMO_DE_ITENS = 5

/** 1 quando a tela nova vem da direita e -1 quando vem da esquerda. */
export function sentidoDaTroca(de: string, para: string): number {
  return Math.sign(TELAS.indexOf(para) - TELAS.indexOf(de))
}

/** Se a lista mudou porque alguém criou ou excluiu. Carregar, editar e mover um item de lugar não contam. */
export function criouOuExcluiu(antes: { id: number }[] | undefined, depois: { id: number }[] | undefined): boolean {
  if (!antes || !depois) return false
  const ids = new Set(antes.map(({ id }) => id))
  const mantidos = depois.filter(({ id }) => ids.has(id)).length
  const mudancas = antes.length + depois.length - 2 * mantidos
  return mudancas > 0 && mudancas <= MAXIMO_DE_ITENS
}

export interface Filho<E> {
  elemento: E
  /** Chegou depois da primeira vez e por isso anima ao entrar. */
  novo: boolean
  /** Já saiu, mas fica até a animação acabar. */
  saindo: boolean
}

/**
 * Os filhos atuais, com os que saíram ainda no lugar em que estavam. Sem `animar`, quem entra e quem sai muda na
 * hora, e só quem já estava saindo termina.
 */
export function juntar<E extends { key: unknown }>(antes: Filho<E>[], atuais: E[], animar: boolean): Filho<E>[] {
  const anteriores = new Map(antes.map((filho) => [filho.elemento.key, filho]))
  const chaves = new Set(atuais.map(({ key }) => key))
  const juntos = atuais.map((elemento): Filho<E> => {
    const anterior = anteriores.get(elemento.key)
    const novo = anterior ? anterior.novo || anterior.saindo : animar
    return { elemento, novo, saindo: false }
  })

  antes.forEach((filho, indice) => {
    if (chaves.has(filho.elemento.key) || !(animar || filho.saindo)) return
    const vizinho = antes[indice - 1]?.elemento.key
    const posicao = juntos.findIndex(({ elemento }) => elemento.key === vizinho) + 1
    juntos.splice(posicao, 0, { ...filho, saindo: true })
  })
  return juntos
}
