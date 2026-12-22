import { useState } from 'react'
import { listarCategorias } from '../categorias'
import { Icone } from '../componentes/Icone'
import { useConsulta } from '../useConsulta'
import { FolhaDeLancamento } from './FolhaDeLancamento'

/** Botão fixo que abre um novo lançamento. Vem no fim da tela, onde reserva o espaço que ele cobre. */
export function BotaoLancar() {
  const categorias = useConsulta(listarCategorias)
  const [aberta, setAberta] = useState(false)

  return (
    <div className="h-18">
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="fixed right-[max(20px,calc(50vw-220px))] bottom-[calc(88px+env(safe-area-inset-bottom))] flex h-14 items-center gap-1.5 rounded-pilula bg-primaria pr-5.5 pl-4.5 font-bold text-white shadow-[0_6px_18px_rgb(31_26_33/0.22)] transition duration-(--tempo-toque) ease-troca hover:bg-primaria-forte motion-safe:active:scale-97"
      >
        <Icone nome="mais" />
        Lançar
      </button>
      {categorias && aberta && <FolhaDeLancamento categorias={categorias} aoFechar={() => setAberta(false)} />}
    </div>
  )
}
