import { useEffect, useRef, type ComponentProps, type PointerEvent, type RefObject, type SyntheticEvent } from 'react'
import { useAreaVisivel } from '../areaVisivel'
import { protegerOQueEstaAtras, toqueFecha, type Ponto } from '../tocarFora'
import { travarPagina } from '../travarPagina'

// Uma vez para o app todo: há listas e calendários também fora de diálogos.
protegerOQueEstaAtras()

export interface PropsDoDialogo {
  /** Dá acesso ao `close()` nativo, a única forma de fechar com animação. */
  ref: RefObject<HTMLDialogElement | null>
  /** Chamado depois da animação de saída. É a hora de deixar de renderizar o diálogo. */
  aoFechar: () => void
}

/**
 * `<dialog>` modal que abre ao ser renderizado, com o foco no elemento marcado com `data-foco`.
 * Fecha com um toque fora sem depender de `closedby`, que o Safari só conhece a partir do 27.3.
 */
export function Dialogo({ ref, aoFechar, ...props }: PropsDoDialogo & Omit<ComponentProps<'dialog'>, 'ref'>) {
  useEffect(() => {
    const dialogo = ref.current!
    const destravar = travarPagina(dialogo)
    dialogo.showModal()
    dialogo.querySelector<HTMLElement>('[data-foco]')?.focus()
    return destravar
  }, [ref])
  useAreaVisivel(ref)
  const inicio = useRef<Ponto>(null)
  const fechar = useRef(false)

  function comecarToque({ target, currentTarget, clientX, clientY }: PointerEvent) {
    // O toque no fundo escurecido tem o próprio diálogo como alvo.
    // Durante a saída de outro diálogo, o segundo toque de um toque duplo cairia neste e o fecharia junto.
    const outroSaindo = !!document.querySelector('dialog:not([open])')
    inicio.current = target === currentTarget && !outroSaindo ? { clientX, clientY } : null
    fechar.current = false
  }

  // Decide ao soltar, antes que o teclado recolha e o diálogo mude de lugar.
  function soltarToque({ currentTarget, clientX, clientY }: PointerEvent) {
    const retangulo = currentTarget.getBoundingClientRect()
    const ehFolha = currentTarget.getAttribute('role') !== 'alertdialog'
    fechar.current = !!inicio.current && toqueFecha(inicio.current, { clientX, clientY }, retangulo, ehFolha)
  }

  // Fecha só no clique: fechando antes, o navegador o entregaria ao que está atrás.
  function fecharSeTocouFora() {
    if (fechar.current) ref.current?.close()
    fechar.current = false
  }

  async function esperarAnimacao({ currentTarget: dialogo }: SyntheticEvent<HTMLDialogElement>) {
    // O navegador pode cancelar uma animação no último quadro, o que também conta como fim.
    await Promise.allSettled(dialogo.getAnimations().map((animacao) => animacao.finished))
    // Outro diálogo pode ter tomado o lugar deste durante a animação.
    if (dialogo.isConnected) aoFechar()
  }

  return (
    <dialog
      ref={ref}
      onClose={esperarAnimacao}
      onPointerDown={comecarToque}
      onPointerUp={soltarToque}
      onClick={fecharSeTocouFora}
      {...props}
    />
  )
}
