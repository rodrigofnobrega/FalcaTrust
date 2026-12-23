import type { Tipo } from '../db'
import { Icone } from './Icone'
import { Segmentado } from './Segmentado'

const TIPOS = [
  {
    valor: 'saida' as const,
    className: 'has-checked:text-saida',
    texto: (
      <>
        <Icone nome="saida" tamanho={18} />
        Saiu
      </>
    ),
  },
  {
    valor: 'entrada' as const,
    className: 'has-checked:text-entrada',
    texto: (
      <>
        <Icone nome="entrada" tamanho={18} />
        Entrou
      </>
    ),
  },
]

interface Props {
  valor: Tipo
  aoMudar: (tipo: Tipo) => void
}

export function SeletorDeTipo(props: Props) {
  return <Segmentado rotulo="Tipo" opcoes={TIPOS} {...props} />
}
