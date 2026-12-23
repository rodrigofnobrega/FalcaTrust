import { useEffect, type ComponentProps, type RefObject, type SyntheticEvent } from 'react'
import { useAreaVisivel } from '../areaVisivel'

export interface PropsDoDialogo {
  /** Dá acesso ao `close()` nativo, a única forma de fechar com animação. */
  ref: RefObject<HTMLDialogElement | null>
  /** Chamado depois da animação de saída. É a hora de deixar de renderizar o diálogo. */
  aoFechar: () => void
}

/** `<dialog>` modal que abre ao ser renderizado, com o foco no elemento marcado com `data-foco`. */
export function Dialogo({ ref, aoFechar, ...props }: PropsDoDialogo & Omit<ComponentProps<'dialog'>, 'ref'>) {
  useEffect(() => {
    ref.current?.showModal()
    ref.current?.querySelector<HTMLElement>('[data-foco]')?.focus()
  }, [ref])
  useAreaVisivel(ref)

  async function esperarAnimacao({ currentTarget: dialogo }: SyntheticEvent<HTMLDialogElement>) {
    // O navegador pode cancelar uma animação no último quadro, o que também conta como fim.
    await Promise.allSettled(dialogo.getAnimations().map((animacao) => animacao.finished))
    // Outro diálogo pode ter tomado o lugar deste durante a animação.
    if (dialogo.isConnected) aoFechar()
  }

  return <dialog ref={ref} onClose={esperarAnimacao} {...props} />
}
