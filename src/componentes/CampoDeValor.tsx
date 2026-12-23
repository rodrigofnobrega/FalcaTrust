import type { RefObject, SyntheticEvent } from 'react'
import { formatarReais, lerDigitacao } from '../dinheiro'
import { Campo } from './Campo'

interface Props {
  ref?: RefObject<HTMLInputElement | null>
  rotulo: string
  dica?: string
  erro?: string | null
  /** Inteiro em centavos. */
  valor: number
  aoMudar: (centavos: number) => void
}

/** Campo de dinheiro que abre o teclado numérico e é preenchido a partir dos centavos. */
export function CampoDeValor({ ref, rotulo, dica, erro, valor, aoMudar }: Props) {
  return (
    <Campo rotulo={rotulo} dica={dica} erro={erro}>
      {({ className, ...controle }) => (
        <input
          {...controle}
          ref={ref}
          data-foco
          inputMode="numeric"
          autoComplete="off"
          value={formatarReais(valor)}
          onChange={(evento) => aoMudar(lerDigitacao(evento.target.value))}
          onSelect={manterCursorNoFim}
          className={`h-16 text-titulo ${className}`}
        />
      )}
    </Campo>
  )
}

/** No meio do texto, um algarismo digitado entraria na casa errada. Selecionar um trecho continua possível. */
function manterCursorNoFim({ currentTarget: campo }: SyntheticEvent<HTMLInputElement>) {
  const fim = campo.value.length
  if (campo.selectionStart !== campo.selectionEnd || campo.selectionEnd === fim) return
  campo.setSelectionRange(fim, fim)
}
