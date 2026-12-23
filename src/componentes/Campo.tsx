import { useId, type ReactNode } from 'react'
import { MensagemDeErro } from './MensagemDeErro'
import { Presenca } from './Presenca'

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
  /** Orientação sobre o que preencher. */
  dica?: string
  erro?: string | null
  /** Recebe os atributos que ligam o controle ao rótulo e ao erro. */
  children: (controle: Controle) => ReactNode
}

export function Campo({ rotulo, dica, erro, children }: Props) {
  const id = useId()
  const idDoErro = `${id}-erro`
  const idDaDica = `${id}-dica`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-rotulo font-semibold">
        {rotulo}
      </label>
      {children({
        id,
        className: CAIXA,
        'aria-invalid': erro ? true : undefined,
        'aria-describedby': [erro && idDoErro, dica && idDaDica].filter(Boolean).join(' ') || undefined,
      })}
      <Presenca className="abre -mt-1.5 *:*:mt-1.5">
        {erro && <MensagemDeErro id={idDoErro}>{erro}</MensagemDeErro>}
      </Presenca>
      {dica && (
        <p id={idDaDica} className="mt-1.5 text-rotulo text-pretty text-apoio">
          {dica}
        </p>
      )}
    </div>
  )
}
