import { useId, type ReactNode } from 'react'
import { Botao } from './Botao'
import { Dialogo, type PropsDoDialogo } from './Dialogo'

interface Props extends PropsDoDialogo {
  titulo: string
  /** Diz com clareza o que será perdido. */
  texto: string
  /** Nome da ação, como "Excluir". */
  acao: string
  aoConfirmar: () => void
  children?: ReactNode
}

/** Diálogo central que pede confirmação antes de uma ação sem volta. */
export function Confirmacao({ ref, aoFechar, titulo, texto, acao, aoConfirmar, children }: Props) {
  const id = useId()

  return (
    <Dialogo
      ref={ref}
      aoFechar={aoFechar}
      role="alertdialog"
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-texto`}
      className="m-auto w-[calc(100%-40px)] max-w-80 rounded-folha bg-elevado p-5 text-texto [--fora:scale(0.94)]"
    >
      <h2 id={`${id}-titulo`} className="mb-2 text-secao">
        {titulo}
      </h2>
      <p id={`${id}-texto`} className="text-pretty wrap-anywhere">
        {texto}
      </p>
      {children && <div className="mt-4">{children}</div>}
      <div className="mt-6 grid grid-cols-2 gap-2">
        <Botao variante="secundario" data-foco onClick={() => ref.current?.close()}>
          Cancelar
        </Botao>
        <Botao variante="perigo" onClick={aoConfirmar}>
          {acao}
        </Botao>
      </div>
    </Dialogo>
  )
}
