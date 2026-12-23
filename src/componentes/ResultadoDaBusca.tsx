import { descreverResultado } from '../categorias'
import { Presenca } from './Presenca'

interface Props {
  busca: string
  total: number
  className: string
}

/** Diz ao leitor de tela quantas categorias a busca encontrou e mostra o aviso quando não há nenhuma. */
export function ResultadoDaBusca({ busca, total, className }: Props) {
  const texto = busca.trim() && descreverResultado(total)

  return (
    <div className="relative">
      <p role="status" className="sr-only">
        {texto}
      </p>
      <Presenca className="troca">
        {texto && total === 0 && (
          <p aria-hidden="true" className={`text-center text-pretty text-apoio ${className}`}>
            {texto}
          </p>
        )}
      </Presenca>
    </div>
  )
}
