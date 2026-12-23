import type { Categoria, Lancamento, Recorrencia, Tipo } from './db'

/** De antes de a categoria pertencer a um tipo, quando ela não vem dele. */
export type CategoriaSemTipo = Omit<Categoria, 'tipo'> & Partial<Pick<Categoria, 'tipo'>>

interface Registros<C> {
  categorias: C[]
  lancamentos: Lancamento[]
  recorrencias: Recorrencia[]
}

/**
 * Dá um tipo às categorias que não têm e liga cada registro à do tipo dele. A que é usada nos dois
 * vira duas: a original fica com as saídas, e a nova, com as entradas. O que já está certo volta
 * como o mesmo objeto.
 */
export function separarPorTipo({ categorias, lancamentos, recorrencias }: Registros<CategoriaSemTipo>): Registros<Categoria> {
  const usos = [...lancamentos, ...recorrencias]
  const separadas = categorias.map((categoria) => comTipo(categoria, usos))
  const porId = new Map(separadas.map((categoria) => [categoria.id, categoria]))
  let ultimoId = Math.max(0, ...porId.keys())

  function doOutroTipo({ nome }: Categoria, tipo: Tipo): Categoria {
    const existente = separadas.find((outra) => outra.tipo === tipo && mesmoNome(outra.nome, nome))
    if (existente) return existente

    const nova = { id: ++ultimoId, tipo, nome }
    separadas.push(nova)
    return nova
  }

  function ligar<R extends Lancamento | Recorrencia>(registro: R): R {
    const atual = porId.get(registro.categoriaId)
    if (!atual || atual.tipo === registro.tipo) return registro
    return { ...registro, categoriaId: doOutroTipo(atual, registro.tipo).id }
  }

  return { lancamentos: lancamentos.map(ligar), recorrencias: recorrencias.map(ligar), categorias: separadas }
}

export function mesmoNome(a: string, b: string): boolean {
  // Ignora a caixa, mas não os acentos.
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'accent' }) === 0
}

function comTipo(categoria: CategoriaSemTipo, usos: (Lancamento | Recorrencia)[]): Categoria {
  if (jaTemTipo(categoria)) return categoria

  const tipos = new Set(usos.filter(({ categoriaId }) => categoriaId === categoria.id).map(({ tipo }) => tipo))
  return { ...categoria, tipo: tipos.has('entrada') && !tipos.has('saida') ? 'entrada' : 'saida' }
}

function jaTemTipo(categoria: CategoriaSemTipo): categoria is Categoria {
  return categoria.tipo !== undefined
}
