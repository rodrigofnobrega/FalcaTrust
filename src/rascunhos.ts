import { useState } from 'react'
import type * as z from 'zod/mini'

// Ficam fora do banco e do backup. O `localStorage` é síncrono, então o que foi digitado já está
// guardado se o sistema encerrar o app sem aviso.
const PREFIXO = 'falcatrust-rascunho-'

/** Os campos que entram no rascunho, cada um com o que aceita de volta. O `null` guardado vale campo esvaziado. */
export type CamposDoRascunho<V> = { [Campo in keyof V]?: z.ZodMiniType }

/** O que foi guardado, só com os campos válidos. Vazio se não houver nada que se aproveite. */
export function lerRascunho<V>(chave: string, campos: CamposDoRascunho<V>): Partial<V> {
  const guardado = lerGuardado(chave)
  const validos = Object.entries<z.ZodMiniType>(campos as Record<string, z.ZodMiniType>).flatMap(([campo, formato]) => {
    if (!Object.hasOwn(guardado, campo)) return []
    const resultado = formato.safeParse(guardado[campo])
    return resultado.success ? [[campo, resultado.data ?? undefined]] : []
  })
  return Object.fromEntries(validos) as Partial<V>
}

/** Guarda só o que difere do inicial, para o resto continuar acompanhando o dia e o registro. */
export function guardarRascunho<V>(chave: string, campos: CamposDoRascunho<V>, iniciais: V, valores: V) {
  const mudados = camposMudados(campos, iniciais, valores)
  if (mudados.length === 0) return apagarRascunho(chave)

  const rascunho = Object.fromEntries(mudados.map((campo) => [campo, valores[campo] ?? null]))
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(rascunho))
  } catch {
    // Melhor sem rascunho do que voltar com um que ficou para trás.
    apagarRascunho(chave)
  }
}

export function apagarRascunho(chave: string) {
  try {
    localStorage.removeItem(PREFIXO + chave)
  } catch {
    // Sem armazenamento, não há o que apagar.
  }
}

export function apagarTodosOsRascunhos() {
  try {
    Object.keys(localStorage)
      .filter((chave) => chave.startsWith(PREFIXO))
      .forEach((chave) => localStorage.removeItem(chave))
  } catch {
    // Sem armazenamento, não há o que apagar.
  }
}

/** O que o formulário mostra ao abrir. `ajustar` corrige o que não vale mais, como uma categoria excluída. */
export function abrirRascunho<V>(
  chave: string,
  campos: CamposDoRascunho<V>,
  iniciais: V,
  ajustar: (valores: V) => V = (valores) => valores,
) {
  const originais = ajustar(iniciais)
  const valores = ajustar({ ...iniciais, ...lerRascunho(chave, campos) })
  return { iniciais, originais, valores, recuperado: camposMudados(campos, originais, valores).length > 0 }
}

/**
 * Os valores de um formulário, guardados a cada mudança. Os iniciais e o `ajustar` valem os do
 * momento em que ele foi aberto.
 */
export function useRascunho<V>(
  chave: string,
  campos: CamposDoRascunho<V>,
  iniciais: () => V,
  ajustar?: (valores: V) => V,
) {
  const [abertura] = useState(() => abrirRascunho(chave, campos, iniciais(), ajustar))
  const [valores, setValores] = useState(abertura.valores)
  const [recuperado, setRecuperado] = useState(abertura.recuperado)

  function definir(novos: V) {
    setValores(novos)
    guardarRascunho(chave, campos, abertura.iniciais, novos)
  }

  /** Apaga o rascunho e passa a mostrar estes valores. */
  function recomecar(novos: V) {
    apagarRascunho(chave)
    setValores(novos)
    setRecuperado(false)
  }

  return {
    valores,
    definir,
    recomecar,
    /** Se o formulário abriu com algo que ficou de antes. */
    recuperado,
    descartar: () => recomecar(abertura.originais),
    apagar: () => apagarRascunho(chave),
  }
}

function camposMudados<V>(campos: CamposDoRascunho<V>, antes: V, depois: V): (keyof V & string)[] {
  // A descrição apagada volta como texto vazio, que é o mesmo que não ter.
  return (Object.keys(campos) as (keyof V & string)[]).filter((campo) => (antes[campo] ?? '') !== (depois[campo] ?? ''))
}

function lerGuardado(chave: string): Record<string, unknown> {
  try {
    const guardado: unknown = JSON.parse(localStorage.getItem(PREFIXO + chave) ?? '{}')
    return typeof guardado === 'object' && guardado !== null ? (guardado as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}
