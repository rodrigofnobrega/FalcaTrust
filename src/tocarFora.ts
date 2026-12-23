export interface Ponto {
  clientX: number
  clientY: number
}

type Retangulo = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>

function estaFora({ clientX, clientY }: Ponto, { left, right, top, bottom }: Retangulo) {
  return clientX < left || clientX > right || clientY < top || clientY > bottom
}

/** Só fecha o toque que começa e termina fora, para um arrasto não descartar o que foi digitado. */
export function toqueFecha(inicio: Ponto, fim: Ponto, retangulo: Retangulo) {
  return estaFora(inicio, retangulo) && estaFora(fim, retangulo)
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
  let engolir = false

  function comecar(evento: PointerEvent) {
    // O `:is` ignora o que o navegador não conhece, em vez de recusar o seletor inteiro.
    const suspenso = document.querySelector(':is(:popover-open, select:open)')
    engolir = !!suspenso && acertaOQueEstaAtras(suspenso, evento.target as Element)
    // Um `select` atrás abriria já no início do toque, antes do clique.
    if (engolir) evento.preventDefault()
  }

  function clicar(evento: MouseEvent) {
    // O clique do teclado vem com `detail` zero e não é o deste toque.
    if (!engolir || evento.detail === 0) return
    engolir = false
    evento.preventDefault()
    evento.stopPropagation()
  }

  // Na captura do documento, antes dos ouvintes do React.
  document.addEventListener('pointerdown', comecar, true)
  document.addEventListener('click', clicar, true)
}
