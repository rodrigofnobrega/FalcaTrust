import type { Tipo } from '../db'
import { formatarReais } from '../dinheiro'
import { Icone } from './Icone'

interface Props {
  tipo: Tipo
  /** Inteiro em centavos, sempre positivo. */
  valor: number
}

/** Valor com seta, sinal e cor, que o leitor de tela anuncia como entrada ou saída. */
export function ValorComSinal({ tipo, valor }: Props) {
  const entrada = tipo === 'entrada'

  return (
    <span
      className={`flex shrink-0 items-center gap-1 font-semibold whitespace-nowrap ${entrada ? 'text-entrada' : 'text-saida'}`}
    >
      <Icone nome={tipo} tamanho={18} />
      <span className="sr-only">{entrada ? 'Entrada: ' : 'Saída: '}</span>
      {entrada ? '+' : '−'}
      {formatarReais(valor)}
    </span>
  )
}
