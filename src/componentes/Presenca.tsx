import { Children, isValidElement, useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { juntar } from '../animacao'

interface Props {
  /** Use `li` dentro de listas. */
  como?: 'div' | 'li'
  /** Como cada filho entra e sai: `abre`, `linha`, `troca` ou `tela`, do index.css. Sem nenhuma, só a opacidade muda. */
  className?: string
  /** Desligue quando a mudança não é uma criação nem uma exclusão, como ao filtrar uma lista. */
  animar?: boolean
  children: ReactNode
}

/**
 * Anima os filhos que aparecem e segura os que saem até a animação acabar, como estavam na última vez.
 * Os que vieram na primeira vez não animam. Ao trocar um filho por outro, dê uma `key` a cada um.
 */
export function Presenca({ como = 'div', className = '', animar = true, children }: Props) {
  const [ultima, setUltima] = useState(() => ({ children, filhos: juntar([], elementosDe(children), false) }))
  if (ultima.children !== children) {
    setUltima({ children, filhos: juntar(ultima.filhos, elementosDe(children), animar) })
  }

  return ultima.filhos.map((filho) => (
    <Peca
      key={filho.elemento.key}
      como={como}
      className={className}
      novo={filho.novo}
      saindo={filho.saindo}
      aoSair={() => setUltima((atual) => ({ ...atual, filhos: atual.filhos.filter((outro) => outro !== filho) }))}
    >
      {filho.elemento}
    </Peca>
  ))
}

const elementosDe = (children: ReactNode) => Children.toArray(children).filter((filho) => isValidElement(filho))

interface PropsDaPeca extends Required<Pick<Props, 'como' | 'className' | 'children'>> {
  novo: boolean
  saindo: boolean
  aoSair: () => void
}

function Peca({ como, className, novo, saindo, aoSair, children }: PropsDaPeca) {
  const peca = useRef<HTMLDivElement>(null)
  const Elemento = como as 'div'
  const sair = useEffectEvent(aoSair)

  useEffect(() => {
    if (!saindo) return
    let voltou = false
    // As de dentro contam para a folha que ainda está fechando em uma tela que saiu. Sem suporte, não há nenhuma.
    const transicoes = peca.current!.getAnimations({ subtree: true }).filter((animacao) => animacao instanceof CSSTransition)
    void Promise.allSettled(transicoes.map(({ finished }) => finished)).then(() => {
      if (!voltou) sair()
    })
    return () => {
      voltou = true
    }
  }, [saindo])

  return (
    <Elemento
      ref={peca}
      className={`presenca ${className}`}
      data-novo={novo || undefined}
      data-saindo={saindo || undefined}
      inert={saindo}
    >
      <div>{children}</div>
    </Elemento>
  )
}
