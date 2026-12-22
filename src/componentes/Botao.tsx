import type { ComponentProps } from 'react'

const TOQUE = 'rounded-base transition duration-(--tempo-toque) ease-troca motion-safe:active:scale-97'

const VARIANTES = {
  primario: 'bg-primaria px-5 text-white hover:bg-primaria-forte',
  secundario: 'bg-superficie px-5 hover:bg-divisao',
  texto: 'px-3 text-ativo hover:bg-selecao',
  textoPerigo: 'px-3 text-saida hover:bg-superficie',
  perigo: 'bg-perigo px-5 text-white hover:bg-perigo-forte',
}

/** Classes do botão só com ícone, que também serve para links. */
export const BOTAO_DE_ICONE = `grid size-11 shrink-0 place-items-center hover:bg-superficie ${TOQUE}`

interface Props extends ComponentProps<'button'> {
  variante?: keyof typeof VARIANTES
}

export function Botao({ variante = 'primario', type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      className={`flex min-h-12 items-center justify-center gap-2 font-semibold ${TOQUE} ${VARIANTES[variante]}`}
      {...props}
    />
  )
}
