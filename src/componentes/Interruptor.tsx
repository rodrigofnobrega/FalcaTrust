import { useId } from 'react'
import { Presenca } from './Presenca'

interface Props {
  rotulo: string
  /** Explica o efeito de ligar. O leitor de tela anuncia quando ela muda. */
  dica: string
  ligado: boolean
  aoMudar: (ligado: boolean) => void
}

/** Liga e desliga uma opção, em uma linha toda tocável. */
export function Interruptor({ rotulo, dica, ligado, aoMudar }: Props) {
  const idDaDica = useId()

  return (
    <div>
      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3">
        {rotulo}
        <input
          type="checkbox"
          role="switch"
          aria-describedby={idDaDica}
          checked={ligado}
          onChange={(evento) => aoMudar(evento.target.checked)}
          className="h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-pilula bg-controle p-[3px] transition-colors duration-(--tempo-estado) ease-troca before:block before:size-5.5 before:rounded-full before:bg-white before:transition-transform before:duration-(--tempo-estado) before:ease-entrada checked:bg-primaria checked:before:translate-x-5 motion-reduce:before:transition-none"
        />
      </label>
      <div id={idDaDica} aria-live="polite" className="text-rotulo text-pretty text-apoio">
        <Presenca className="abre">{dica && <p>{dica}</p>}</Presenca>
      </div>
    </div>
  )
}
