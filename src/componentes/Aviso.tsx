import { Presenca } from './Presenca'

interface Props {
  /** Muda a cada aviso, para que o mesmo texto apareça e seja lido de novo. */
  vez: number
  texto?: string
}

/** Mensagem curta no topo, que some sozinha. Fica sempre na tela porque o leitor só anuncia o que muda dentro dela. */
export function Aviso({ vez, texto }: Props) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-5 top-[max(12px,env(safe-area-inset-top))] grid justify-items-center"
    >
      {/* Na mesma célula, o aviso seguinte entra enquanto o anterior ainda some. */}
      <Presenca className="[grid-area:1/1]">
        {texto && (
          <p
            key={vez}
            className="animate-aviso rounded-base bg-texto px-4 py-3 font-medium text-fundo [--fora:translateY(-16px)]"
          >
            {texto}
          </p>
        )}
      </Presenca>
    </div>
  )
}
