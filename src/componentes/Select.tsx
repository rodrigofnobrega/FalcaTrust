import type { ComponentProps } from 'react'
import { Icone } from './Icone'

interface Props extends ComponentProps<'select'> {
  /** Texto mostrado enquanto nada foi escolhido, quando o valor é vazio. */
  convite: string
}

/** `select` nativo com a aparência definida no index.css. */
export function Select({ convite, className = '', children, ...props }: Props) {
  return (
    <div className="relative">
      <select className={`peer pr-11 has-[option[value='']:checked]:text-apoio ${className}`} {...props}>
        <option value="" disabled hidden>
          {convite}
        </option>
        {children}
      </select>
      <Icone
        nome="abaixo"
        tamanho={20}
        className="pointer-events-none absolute top-3.5 right-3.5 transition duration-(--tempo-estado) ease-entrada motion-safe:peer-open:rotate-180"
      />
    </div>
  )
}
