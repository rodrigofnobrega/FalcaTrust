import type { ReactNode } from 'react'
import { Icone, type NomeDoIcone } from './Icone'

/** Classes da linha tocável, que pode ser um botão ou um link com um `Item` dentro. */
export const LINHA =
  '-mx-3 flex min-h-15 w-[calc(100%+24px)] items-center justify-between gap-3 rounded-base px-3 py-2.5 text-left transition-colors duration-(--tempo-toque) ease-troca hover:bg-superficie'

interface Props {
  titulo: string
  detalhe?: string
  icone?: NomeDoIcone
  /** Conteúdo à direita, como um valor. */
  children?: ReactNode
}

export function Item({ titulo, detalhe, icone, children }: Props) {
  return (
    <>
      <span className="min-w-0">
        <span className="block font-medium wrap-anywhere">{titulo}</span>
        {detalhe && <span className="block text-rotulo text-apoio wrap-anywhere">{detalhe}</span>}
      </span>
      {icone && <Icone nome={icone} tamanho={20} className="text-apoio" />}
      {children}
    </>
  )
}
