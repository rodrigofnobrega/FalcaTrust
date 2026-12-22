import { useId, type ReactNode } from 'react'
import { Icone } from './Icone'

const CAIXA =
  'min-h-12 w-full rounded-base border border-controle bg-fundo px-3.5 caret-ativo transition duration-(--tempo-toque) ease-troca ' +
  'placeholder:text-apoio hover:border-texto ' +
  'focus-visible:border-ativo focus-visible:outline-none focus-visible:inset-ring focus-visible:inset-ring-ativo ' +
  'aria-invalid:border-saida aria-invalid:inset-ring aria-invalid:inset-ring-saida'

interface Controle {
  id: string
  className: string
  'aria-invalid'?: true
  'aria-describedby'?: string
}

interface Props {
  rotulo: string
  erro?: string | null
  /** Recebe os atributos que ligam o controle ao rótulo e ao erro. */
  children: (controle: Controle) => ReactNode
}

export function Campo({ rotulo, erro, children }: Props) {
  const id = useId()
  const idDoErro = `${id}-erro`

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-rotulo font-semibold">
        {rotulo}
      </label>
      {children({
        id,
        className: CAIXA,
        'aria-invalid': erro ? true : undefined,
        'aria-describedby': erro ? idDoErro : undefined,
      })}
      {erro && (
        <p id={idDoErro} role="alert" className="flex gap-1.5 text-rotulo text-saida">
          <Icone nome="alerta" tamanho={18} />
          <span className="min-w-0 wrap-anywhere">{erro}</span>
        </p>
      )}
    </div>
  )
}
