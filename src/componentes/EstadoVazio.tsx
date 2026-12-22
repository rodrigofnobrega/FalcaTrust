import type { ReactNode } from 'react'
import { Icone, type NomeDoIcone } from './Icone'

interface Props {
  icone: NomeDoIcone
  titulo: string
  texto: string
  children?: ReactNode
}

export function EstadoVazio({ icone, titulo, texto, children }: Props) {
  return (
    <div className="grid justify-items-center gap-2 px-3 py-12 text-center">
      <Icone nome={icone} tamanho={44} className="mb-1 text-ativo" />
      <h2 className="text-secao text-balance">{titulo}</h2>
      <p className="text-pretty text-apoio">{texto}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
