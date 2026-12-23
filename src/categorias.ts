import { db, type Categoria } from './db'
import { plural } from './plural'

export interface CategoriaComUso extends Categoria {
  lancamentos: number
  recorrencias: number
}

/** Diz o que corrigir no nome, ou null se ele puder ser usado. */
export function erroDoNome(nome: string, outras: Categoria[]): string | null {
  if (!nome) return 'Suspeito sem nome não dá. Escreva um.'

  const repetida = outras.find((outra) => mesmoNome(outra.nome, nome))
  return repetida ? `${repetida.nome} já está na lista. Escolha outro nome.` : null
}

/** Diz o que falta para excluir uma categoria, ou null se não faltar nada. */
export function erroDaExclusao(emUso: boolean, outras: Categoria[], destinoId?: number): string | null {
  if (!emUso) return null
  if (outras.length === 0) return 'Está em uso e é a única que restou. Crie outra antes de excluir esta.'
  if (outras.some(({ id }) => id === destinoId)) return null
  return 'Alguém tem que assumir. Escolha uma categoria.'
}

/** Descreve o uso como "2 lançamentos e 1 recorrência", ou vazio se não houver nenhum. */
export function descreverUso({ lancamentos, recorrencias }: CategoriaComUso): string {
  const partes = []
  if (lancamentos) partes.push(plural(lancamentos, 'lançamento', 'lançamentos'))
  if (recorrencias) partes.push(plural(recorrencias, 'recorrência', 'recorrências'))
  return partes.join(' e ')
}

/** Inclui a recém-criada enquanto a consulta não a traz, para o campo não ficar vazio. */
export function comANova(categorias: Categoria[], nova?: Categoria): Categoria[] {
  if (!nova || categorias.some(({ id }) => id === nova.id)) return categorias
  return [...categorias, nova]
}

export async function listarCategorias(): Promise<CategoriaComUso[]> {
  const categorias = await db.categorias.toArray()
  const comUso = await Promise.all(
    categorias.map(async (categoria) => ({
      ...categoria,
      lancamentos: await registrosDe(categoria.id).lancamentos.count(),
      recorrencias: await registrosDe(categoria.id).recorrencias.count(),
    })),
  )
  return comUso.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}

/** Cria a categoria, ou renomeia a do `id`. Devolve o id dela, ou o erro que impediu. */
export function salvarCategoria(nome: string, id?: number): Promise<number | string> {
  const limpo = nome.trim()

  return db.transaction('rw', db.categorias, async () => {
    const erro = erroDoNome(limpo, await outrasAlemDe(id))
    if (erro) return erro

    if (id === undefined) return db.categorias.add({ nome: limpo })
    await db.categorias.update(id, { nome: limpo })
    return id
  })
}

/** Exclui a categoria e passa os registros dela para a de destino. Devolve o erro que impediu, ou null. */
export function excluirCategoria(id: number, destinoId?: number): Promise<string | null> {
  return db.transaction('rw', db.categorias, db.lancamentos, db.recorrencias, async () => {
    const { lancamentos, recorrencias } = registrosDe(id)
    const emUso = (await lancamentos.count()) + (await recorrencias.count()) > 0
    const erro = erroDaExclusao(emUso, await outrasAlemDe(id), destinoId)
    if (erro) return erro

    await lancamentos.modify({ categoriaId: destinoId })
    await recorrencias.modify({ categoriaId: destinoId })
    await db.categorias.delete(id)
    return null
  })
}

function mesmoNome(a: string, b: string): boolean {
  // Ignora a caixa, mas não os acentos.
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'accent' }) === 0
}

function outrasAlemDe(id?: number): Promise<Categoria[]> {
  return db.categorias.filter((categoria) => categoria.id !== id).toArray()
}

function registrosDe(categoriaId: number) {
  return {
    lancamentos: db.lancamentos.where({ categoriaId }),
    recorrencias: db.recorrencias.where({ categoriaId }),
  }
}
