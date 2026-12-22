import { useId, type ReactNode } from 'react'

interface Opcao<T extends string> {
  valor: T
  texto: ReactNode
  /** Classes extras, como `has-checked:text-saida`. */
  className?: string
}

interface Props<T extends string> {
  /** Nome do grupo para o leitor de tela. */
  rotulo: string
  opcoes: Opcao<T>[]
  valor: T
  aoMudar: (valor: T) => void
}

/** Escolha única entre poucas opções, com um marcador que desliza até a atual. */
export function Segmentado<T extends string>({ rotulo, opcoes, valor, aoMudar }: Props<T>) {
  const nome = useId()
  const atual = opcoes.findIndex((opcao) => opcao.valor === valor)

  return (
    <fieldset className="relative grid auto-cols-fr grid-flow-col rounded-base bg-superficie p-[3px]">
      <legend className="sr-only">{rotulo}</legend>
      <span
        className="absolute inset-y-[3px] left-[3px] rounded-interno bg-marcador shadow-[0_1px_3px_rgb(31_26_33/0.16)] transition-transform duration-(--tempo-tela) ease-entrada motion-reduce:transition-none"
        style={{ width: `calc((100% - 6px) / ${opcoes.length})`, transform: `translateX(${atual * 100}%)` }}
      />
      {opcoes.map((opcao) => (
        <label
          key={opcao.valor}
          className={`relative flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-interno outline-offset-2 outline-ativo has-checked:font-semibold has-focus-visible:outline-2 ${opcao.className ?? ''}`}
        >
          <input
            type="radio"
            name={nome}
            checked={opcao.valor === valor}
            onChange={() => aoMudar(opcao.valor)}
            className="sr-only"
          />
          {opcao.texto}
        </label>
      ))}
    </fieldset>
  )
}
