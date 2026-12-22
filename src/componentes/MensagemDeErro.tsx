import type { ReactNode } from 'react'
import { Icone } from './Icone'

interface Props {
  id?: string
  children: ReactNode
}

export function MensagemDeErro({ id, children }: Props) {
  return (
    <p id={id} role="alert" className="flex gap-1.5 text-rotulo text-saida">
      <Icone nome="alerta" tamanho={18} />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </p>
  )
}
