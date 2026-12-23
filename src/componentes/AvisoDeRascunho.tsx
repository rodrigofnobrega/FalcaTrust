import { useEffect, useState, type MouseEvent } from 'react'
import { Botao } from './Botao'

/** Vem no topo do formulário que abriu com um rascunho. */
export function AvisoDeRascunho({ aoDescartar }: { aoDescartar: () => void }) {
  const [anunciar, setAnunciar] = useState(false)

  // O leitor de tela só anuncia o que muda, e não o que já vem escrito quando a folha abre.
  useEffect(() => {
    const espera = setTimeout(() => setAnunciar(true), 100)
    return () => clearTimeout(espera)
  }, [])

  function descartar({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    // O botão some com o aviso e levaria o foco embora.
    currentTarget.form?.querySelector<HTMLElement>('[data-foco]')?.focus()
    aoDescartar()
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-base bg-superficie py-0.5 pr-0.5 pl-3.5">
      <p role="status" className="text-rotulo text-pretty">
        {anunciar && 'Continuando de onde você parou.'}
      </p>
      <Botao variante="texto" onClick={descartar}>
        Descartar
      </Botao>
    </div>
  )
}
