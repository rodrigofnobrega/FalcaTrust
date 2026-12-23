export interface Ponto {
  clientX: number
  clientY: number
}

type Retangulo = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>

export function estaFora({ clientX, clientY }: Ponto, { left, right, top, bottom }: Retangulo, encostaEmbaixo: boolean) {
  if (clientX < left || clientX > right || clientY < top) return true
  return !encostaEmbaixo && clientY > bottom
}

/**
 * Só fecha o toque que começa e termina fora, para um arrasto não descartar o que foi digitado.
 * A folha encosta embaixo e, com o teclado aberto, é pintada além da caixa: ali o toque ainda é nela.
 */
export function toqueFecha(inicio: Ponto, fim: Ponto, retangulo: Retangulo, encostaEmbaixo: boolean) {
  return estaFora(inicio, retangulo, encostaEmbaixo) && estaFora(fim, retangulo, encostaEmbaixo)
}

/** O botão que abre o popover fica de fora, porque é o próprio clique nele que o fecha. */
export function acertaOQueEstaAtras(suspenso: Element, alvo: Element) {
  if (suspenso.contains(alvo)) return false
  return !suspenso.id || !alvo.closest(`[popovertarget="${suspenso.id}"]`)
}

/**
 * O navegador fecha a lista ou o calendário ao tocar fora, mas entrega o mesmo toque ao que está atrás,
 * que acabaria salvando o formulário ou trocando de tela.
 */
export function protegerOQueEstaAtras() {
  let suspensoAtingido: Element | null = null

  function comecar(evento: PointerEvent) {
    // O `:is` ignora o que o navegador não conhece, em vez de recusar o seletor inteiro.
    const suspenso = document.querySelector(':is(:popover-open, select:open)')
    suspensoAtingido = suspenso && acertaOQueEstaAtras(suspenso, evento.target as Element) ? suspenso : null
    // Um `select` atrás abriria já no início do toque, antes do clique.
    if (suspensoAtingido) evento.preventDefault()
  }

  function clicar(evento: MouseEvent) {
    // O clique do teclado vem com `detail` zero e não é o deste toque.
    if (!suspensoAtingido || evento.detail === 0) return
    evento.preventDefault()
    evento.stopPropagation()
    // Se o navegador não fechou, o popover ficaria aberto engolindo todo toque fora. Só no clique,
    // que arrasto e rolagem não disparam.
    if (suspensoAtingido.matches('[popover]:popover-open')) (suspensoAtingido as HTMLElement).hidePopover()
    suspensoAtingido = null
  }

  // Na captura do documento, antes dos ouvintes do React.
  document.addEventListener('pointerdown', comecar, true)
  document.addEventListener('click', clicar, true)
}
