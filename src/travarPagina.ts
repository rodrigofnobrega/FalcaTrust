import { estaFora } from './tocarFora'

export interface Gesto {
  /** Deslocamento do dedo desde o começo do toque. */
  dx: number
  dy: number
  dedos: number
  /** Ampliação atual do zoom de pinça. */
  escala: number
  /** Começou no fundo escurecido ou na faixa pintada abaixo da folha. */
  noFundo: boolean
  emCampo: boolean
}

export interface Caixa {
  overflowY: string
  scrollTop: number
  scrollHeight: number
  clientHeight: number
}

function rolaNaDirecao({ overflowY, scrollTop, scrollHeight, clientHeight }: Caixa, dy: number) {
  if (overflowY !== 'auto' && overflowY !== 'scroll') return false
  if (dy > 0) return scrollTop > 0
  // A folga cobre a posição fracionada de quando o zoom do navegador não é 100%.
  return scrollTop + clientHeight < scrollHeight - 1
}

/**
 * Diz se o toque deve ser cancelado por não ter o que rolar no diálogo, caso em que moveria a página.
 * `caixas` são os elementos do alvo até o diálogo, ou até o popover, que rola por conta própria.
 */
export function seguraGesto({ dx, dy, dedos, escala, noFundo, emCampo }: Gesto, caixas: Caixa[]) {
  // Pinça, e o arrasto de quem está ampliando a tela.
  if (dedos > 1 || Math.abs(escala - 1) > 0.01) return false
  if (dx === 0 && dy === 0) return false
  if (noFundo) return true
  // O texto maior que o campo desliza para o lado.
  if (emCampo && Math.abs(dx) > Math.abs(dy)) return false
  return !caixas.some((caixa) => rolaNaDirecao(caixa, dy))
}

function caixasDoToque(alvo: Element, dialogo: Element) {
  const caixas: Caixa[] = []
  for (let elemento: Element | null = alvo; elemento; elemento = elemento.parentElement) {
    const { scrollTop, scrollHeight, clientHeight } = elemento
    caixas.push({ overflowY: getComputedStyle(elemento).overflowY, scrollTop, scrollHeight, clientHeight })
    if (elemento === dialogo || elemento.matches('[popover]')) break
  }
  return caixas
}

let inicio = { clientX: 0, clientY: 0 }

function comecar({ touches }: TouchEvent) {
  inicio = { clientX: touches[0].clientX, clientY: touches[0].clientY }
}

function mover(evento: TouchEvent) {
  const alvo = evento.target as Element
  const dialogo = alvo.closest('dialog')
  // A lista de um `select` rola em um pseudo-elemento, que o script não enxerga.
  if (!evento.cancelable || alvo.closest('select')) return

  const gesto = {
    dx: evento.touches[0].clientX - inicio.clientX,
    dy: evento.touches[0].clientY - inicio.clientY,
    dedos: evento.touches.length,
    escala: window.visualViewport?.scale ?? 1,
    // O fundo tem o próprio diálogo como alvo.
    noFundo: !dialogo || (alvo === dialogo && estaFora(inicio, dialogo.getBoundingClientRect(), false)),
    emCampo: alvo.matches('input, textarea'),
  }
  if (seguraGesto(gesto, dialogo ? caixasDoToque(alvo, dialogo) : [])) evento.preventDefault()
}

const abertos = new Set<HTMLDialogElement>()
let posicao = 0
let endereco = ''

function travar() {
  const raiz = document.documentElement
  posicao = window.scrollY
  endereco = document.URL
  // Ocupa o lugar da barra de rolagem que some, para o conteúdo não saltar para o lado.
  raiz.style.paddingRight = `${window.innerWidth - raiz.clientWidth}px`
  raiz.style.overflow = 'hidden'
  // O `overflow` não basta no iOS com o teclado aberto: https://webkit.org/b/240860
  document.addEventListener('touchstart', comecar, { passive: true })
  document.addEventListener('touchmove', mover, { passive: false })
}

function soltar() {
  Object.assign(document.documentElement.style, { overflow: '', paddingRight: '' })
  document.removeEventListener('touchstart', comecar)
  document.removeEventListener('touchmove', mover)
}

/**
 * Deixa a página parada enquanto houver um diálogo aberto. Devolve a limpeza para quando
 * o diálogo sai da tela sem passar pelo `close()`.
 */
export function travarPagina(dialogo: HTMLDialogElement) {
  if (abertos.size === 0) travar()
  abertos.add(dialogo)

  function destravar() {
    if (!abertos.delete(dialogo) || abertos.size > 0) return false
    soltar()
    return true
  }

  function aoFecharDialogo() {
    // O iOS desloca a página por conta própria para mostrar o campo em foco.
    // Se o voltar do navegador trocou de tela, a posição guardada era a da outra.
    if (destravar() && document.URL === endereco) window.scrollTo(window.scrollX, posicao)
  }

  dialogo.addEventListener('close', aoFecharDialogo)
  return () => {
    dialogo.removeEventListener('close', aoFecharDialogo)
    destravar()
  }
}
