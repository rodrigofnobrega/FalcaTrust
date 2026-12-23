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
  /** Por id, a do outro tipo com o mesmo nome. */
  const pares = new Map<number, Categoria>()
  let ultimoId = Math.max(0, ...porId.keys())

  function criar(tipo: Tipo, nome: string): Categoria {
    const nova = { id: ++ultimoId, tipo, nome }
    separadas.push(nova)
    return nova
  }

  function parDe({ id, nome }: Categoria, tipo: Tipo): Categoria {
    const par =
      pares.get(id) ?? separadas.find((outra) => outra.tipo === tipo && mesmoNome(outra.nome, nome)) ?? criar(tipo, nome)
    pares.set(id, par)
    return par
  }

  function ligar<R extends Lancamento | Recorrencia>(registro: R): R {
    const atual = porId.get(registro.categoriaId)
    if (!atual || atual.tipo === registro.tipo) return registro
    return { ...registro, categoriaId: parDe(atual, registro.tipo).id }
  }

  return { categorias: separadas, lancamentos: lancamentos.map(ligar), recorrencias: recorrencias.map(ligar) }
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
