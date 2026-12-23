import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { BOTAO_DE_ICONE } from './Botao'
import { Icone } from './Icone'

interface Props {
  titulo: string
  /** Deixa o título só para o leitor de tela, quando outro elemento já abre a tela. */
  oculto?: boolean
  voltar?: { para: string; rotulo: string }
  children?: ReactNode
}

// Ao trocar de tela, o foco sairia da página junto com o link tocado.
function focar(titulo: HTMLElement | null) {
  if (!titulo) return
  titulo.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

export function Cabecalho({ titulo, oculto, voltar, children }: Props) {
  return (
    <header className={oculto ? 'sr-only' : 'mb-2 flex min-h-12 items-center gap-1'}>
      {voltar && (
        <Link to={voltar.para} aria-label={voltar.rotulo} className={`-ml-3 ${BOTAO_DE_ICONE}`}>
          <Icone nome="esquerda" />
        </Link>
      )}
      <h1 ref={focar} tabIndex={-1} className="flex-1 text-titulo outline-none">
        {titulo}
      </h1>
      {children && <div className="-mr-3">{children}</div>}
    </header>
  )
}
