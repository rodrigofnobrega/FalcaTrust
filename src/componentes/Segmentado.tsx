import { useId, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { marcadorSob } from '../segmentado'

/** Quanto o ponteiro anda antes de o toque virar arrasto, em px. */
const LIMIAR = 8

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

/** Escolha única entre poucas opções, com um marcador que desliza até a atual e pode ser arrastado. */
export function Segmentado<T extends string>({ rotulo, opcoes, valor, aoMudar }: Props<T>) {
  const nome = useId()
  const atual = opcoes.findIndex((opcao) => opcao.valor === valor)
  const marcador = useRef<HTMLSpanElement>(null)
  const inicio = useRef<globalThis.PointerEvent>(null)
  const arrastou = useRef(false)

  // O arrasto mexe direto no estilo, para não renderizar a cada movimento.
  function moverMarcador(posicao: number, transicao: '' | 'none') {
    if (!marcador.current) return
    marcador.current.style.transition = transicao
    marcador.current.style.transform = `translateX(${posicao * 100}%)`
  }

  function sobOPonteiro({ currentTarget, clientX }: PointerEvent<HTMLFieldSetElement>) {
    const { offsetLeft, offsetWidth } = marcador.current!
    return marcadorSob(clientX, currentTarget.getBoundingClientRect().left + offsetLeft, offsetWidth, opcoes.length)
  }

  function comecar({ nativeEvent }: PointerEvent) {
    if (!nativeEvent.isPrimary || nativeEvent.button !== 0) return
    inicio.current = nativeEvent
    arrastou.current = false
  }

  function reconhecerArrasto({ currentTarget, pointerId, clientX, clientY }: PointerEvent<HTMLFieldSetElement>) {
    const dx = Math.abs(clientX - inicio.current!.clientX)
    const dy = Math.abs(clientY - inicio.current!.clientY)
    if (Math.max(dx, dy) < LIMIAR) return
    // Na vertical é rolagem, mesmo quando a tela não tem para onde rolar.
    if (dy > dx) {
      inicio.current = null
      return
    }
    arrastou.current = true
    currentTarget.setPointerCapture(pointerId)
  }

  function arrastar(evento: PointerEvent<HTMLFieldSetElement>) {
    if (inicio.current?.pointerId !== evento.pointerId) return
    // O botão foi solto fora do seletor antes de o arrasto começar.
    if (evento.buttons === 0) {
      inicio.current = null
      return
    }
    if (!arrastou.current) reconhecerArrasto(evento)
    if (arrastou.current) moverMarcador(sobOPonteiro(evento).posicao, 'none')
  }

  function soltar(evento: PointerEvent<HTMLFieldSetElement>) {
    if (inicio.current?.pointerId !== evento.pointerId) return
    inicio.current = null
    if (!arrastou.current) return
    const { indice } = sobOPonteiro(evento)
    moverMarcador(indice, '')
    if (indice !== atual) aoMudar(opcoes[indice].valor)
  }

  function cancelar({ pointerId }: PointerEvent) {
    if (inicio.current?.pointerId !== pointerId) return
    inicio.current = null
    moverMarcador(atual, '')
  }

  // O navegador ainda pode disparar um clique depois do arrasto. O do teclado vem com `detail` zero e passa.
  function ignorarCliqueDoArrasto(evento: MouseEvent) {
    if (arrastou.current && evento.detail > 0) evento.preventDefault()
  }

  return (
    <fieldset
      className="relative grid touch-pan-y touch-pinch-zoom select-none auto-cols-fr grid-flow-col rounded-base bg-superficie p-[3px]"
      onPointerDown={comecar}
      onPointerMove={arrastar}
      onPointerUp={soltar}
      onPointerCancel={cancelar}
      onClickCapture={ignorarCliqueDoArrasto}
    >
      <legend className="sr-only">{rotulo}</legend>
      <span
        ref={marcador}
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
