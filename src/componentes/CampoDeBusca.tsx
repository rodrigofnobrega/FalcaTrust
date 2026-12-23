import { useRef, type ComponentProps } from 'react'
import { BOTAO_DE_ICONE } from './Botao'
import { Campo } from './Campo'
import { Icone } from './Icone'
import { Presenca } from './Presenca'

interface Props extends Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'ref'> {
  valor: string
  aoMudar: (valor: string) => void
}

/** Campo de busca pelo nome, com o botão de limpar. */
export function CampoDeBusca({ valor, aoMudar, ...props }: Props) {
  const campo = useRef<HTMLInputElement>(null)

  function limpar() {
    aoMudar('')
    // O botão some junto com o texto e levaria o foco embora.
    campo.current?.focus()
  }

  return (
    <Campo rotulo="Buscar pelo nome">
      {({ className, ...controle }) => (
        <div className="relative">
          {/* `type="search"` faria o Esc apagar o texto em vez de fechar a folha. */}
          <input
            {...controle}
            {...props}
            ref={campo}
            value={valor}
            onChange={(evento) => aoMudar(evento.target.value)}
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            className={`pr-12 ${className}`}
          />
          <Presenca className="absolute top-0.5 right-0.5">
            {valor && (
              <button type="button" aria-label="Limpar busca" onClick={limpar} className={BOTAO_DE_ICONE}>
                <Icone nome="fechar" tamanho={20} />
              </button>
            )}
          </Presenca>
        </div>
      )}
    </Campo>
  )
}
