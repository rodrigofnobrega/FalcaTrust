import { useId } from 'react'
import { descreverData } from '../datas'
import { Calendario } from './Calendario'
import { Campo } from './Campo'
import { Icone } from './Icone'

interface Props {
  rotulo: string
  erro?: string | null
  /** AAAA-MM-DD. */
  valor: string
  aoMudar: (data: string) => void
}

export function CampoDeData({ rotulo, erro, valor, aoMudar }: Props) {
  const idDoCalendario = useId()
  const texto = descreverData(valor)

  return (
    <Campo rotulo={rotulo} erro={erro}>
      {({ className, ...controle }) => (
        // O calendário fica junto do botão para que o Tab siga dele para o próximo campo.
        <div>
          <button
            {...controle}
            type="button"
            popoverTarget={idDoCalendario}
            aria-haspopup="dialog"
            // O rótulo do campo esconderia do leitor de tela a data escolhida.
            aria-label={`${rotulo}: ${texto}`}
            className={`flex items-center justify-between gap-2 text-left ${className}`}
          >
            {texto}
            <Icone nome="calendario" tamanho={20} />
          </button>
          <Calendario id={idDoCalendario} valor={valor} aoEscolher={aoMudar} />
        </div>
      )}
    </Campo>
  )
}
