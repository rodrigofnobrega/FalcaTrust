import { useId, type ReactNode } from 'react'
import { BOTAO_DE_ICONE } from './Botao'
import { Dialogo, type PropsDoDialogo } from './Dialogo'
import { Icone } from './Icone'

interface Props extends PropsDoDialogo {
  titulo: string
  children: ReactNode
}

/** Diálogo que sobe da base da tela, usado para formulários. */
export function Folha({ ref, aoFechar, titulo, children }: Props) {
  const idDoTitulo = useId()

  return (
    <Dialogo
      ref={ref}
      aoFechar={aoFechar}
      closedby="any"
      aria-labelledby={idDoTitulo}
      // No escuro, a folha e o fundo escurecido têm quase a mesma cor, daí o contorno.
      className="mx-auto mt-auto max-h-[94dvh] w-full max-w-120 overscroll-contain rounded-t-folha bg-fundo px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] text-texto shadow-[0_0_0_1px_light-dark(transparent,var(--color-divisao))] [--fora:translateY(100%)]"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id={idDoTitulo} className="text-secao">
          {titulo}
        </h2>
        <button type="button" aria-label="Fechar" onClick={() => ref.current?.close()} className={`-mr-2 ${BOTAO_DE_ICONE}`}>
          <Icone nome="fechar" />
        </button>
      </div>
      {children}
    </Dialogo>
  )
}
