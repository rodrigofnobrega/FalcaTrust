import { useState } from 'react'
import { criouOuExcluiu } from './animacao'

/**
 * Se a última mudança da lista foi criar ou excluir um item. O `contexto` é o filtro ou a busca:
 * quando ele muda, os itens que aparecem e somem são os mesmos de antes e não animam.
 */
export function useAnimarLista(lista: { id: number }[] | undefined, contexto?: unknown): boolean {
  const [ultima, setUltima] = useState({ lista, contexto, animar: false })
  if (ultima.lista === lista && ultima.contexto === contexto) return ultima.animar

  const animar = ultima.contexto === contexto && criouOuExcluiu(ultima.lista, lista)
  setUltima({ lista, contexto, animar })
  return animar
}
