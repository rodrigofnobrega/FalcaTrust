import { db, type Categoria, type Tipo } from './db'
import { plural } from './plural'
import { mesmoNome, type CategoriaSemTipo } from './separacao'

export interface CategoriaComUso extends Categoria {
  lancamentos: number
  recorrencias: number
}

const TIPOS: { tipo: Tipo; titulo: string }[] = [
  { tipo: 'entrada', titulo: 'Entradas' },
  { tipo: 'saida', titulo: 'Saídas' },
]

/** Um grupo por tipo, sem os vazios. */
export function agruparPorTipo<C extends Categoria>(categorias: C[]) {
  return TIPOS.map(({ tipo, titulo }) => ({
    tipo,
    titulo,
    doTipo: categorias.filter((categoria) => categoria.tipo === tipo),
  })).filter(({ doTipo }) => doTipo.length > 0)
}

/** Muda o tipo de um formulário ou filtro e solta a categoria escolhida se ela for do outro. */
export function trocarTipo<E extends { tipo: Tipo | 'todos'; categoriaId?: number }>(
  escolha: E,
  tipo: E['tipo'],
  categorias: Categoria[],
): E {
  const atual = categorias.find(({ id }) => id === escolha.categoriaId)
  const serve = tipo === 'todos' || atual?.tipo === tipo
  return { ...escolha, tipo, categoriaId: serve ? escolha.categoriaId : undefined }
}

/** Diz o que corrigir no nome, ou null se ele puder ser usado. Recebe só as outras do mesmo tipo. */
export function erroDoNome(nome: string, outras: CategoriaSemTipo[]): string | null {
  if (!nome) return 'Suspeito sem nome não dá. Escreva um.'

  const repetida = outras.find((outra) => mesmoNome(outra.nome, nome))
  return repetida ? `${repetida.nome} já está na lista. Escolha outro nome.` : null
}

/** Diz o que falta para excluir uma categoria, ou null se não faltar nada. Recebe só as outras do mesmo tipo. */
export function erroDaExclusao(emUso: boolean, outras: Categoria[], destinoId?: number): string | null {
  if (!emUso) return null
  if (outras.length === 0) return 'Está em uso e é a única desse tipo. Crie outra do mesmo tipo antes de excluir esta.'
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

/** As que têm o trecho em qualquer parte do nome, sem diferenciar caixa nem acentos. */
export function buscarCategorias<C extends Categoria>(categorias: C[], busca: string): C[] {
  const trecho = simplificar(busca)
  return categorias.filter(({ nome }) => simplificar(nome).includes(trecho))
}

function simplificar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export function descreverResultado(total: number): string {
  if (total === 0) return 'Nenhum suspeito com esse nome. Troque ou limpe a busca.'
  return plural(total, 'categoria encontrada', 'categorias encontradas')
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

/** Cria a categoria, ou muda a do `id`. Devolve o id dela, ou o erro que impediu. */
export function salvarCategoria({ tipo, nome }: Omit<Categoria, 'id'>, id?: number): Promise<number | string> {
  const limpo = nome.trim()

  return db.transaction('rw', db.categorias, db.lancamentos, db.recorrencias, async () => {
    const erro = erroDoNome(limpo, await outrasDoTipo(tipo, id))
    if (erro) return erro

    if (id === undefined) return db.categorias.add({ tipo, nome: limpo })

    const atual = await db.categorias.get(id)
    if (atual?.tipo !== tipo && (await estaEmUso(id))) return 'Entrou em uso agora e não muda mais de tipo. Feche e abra de novo.'
    await db.categorias.update(id, { tipo, nome: limpo })
    return id
  })
}

/** Exclui a categoria e passa os registros dela para a de destino, do mesmo tipo. Devolve o erro que impediu, ou null. */
export function excluirCategoria({ id, tipo }: Categoria, destinoId?: number): Promise<string | null> {
  return db.transaction('rw', db.categorias, db.lancamentos, db.recorrencias, async () => {
    const erro = erroDaExclusao(await estaEmUso(id), await outrasDoTipo(tipo, id), destinoId)
    if (erro) return erro

    const { lancamentos, recorrencias } = registrosDe(id)
    await lancamentos.modify({ categoriaId: destinoId })
    await recorrencias.modify({ categoriaId: destinoId })
    await db.categorias.delete(id)
    return null
  })
}

function outrasDoTipo(tipo: Tipo, id?: number): Promise<Categoria[]> {
  // Sem tipo, foi criada por uma aba na versão antiga e ainda pode virar deste.
  return db.categorias.filter((outra) => outra.id !== id && (outra.tipo ?? tipo) === tipo).toArray()
}

async function estaEmUso(id: number): Promise<boolean> {
  const { lancamentos, recorrencias } = registrosDe(id)
  return (await lancamentos.count()) + (await recorrencias.count()) > 0
}

function registrosDe(categoriaId: number) {
  return {
    lancamentos: db.lancamentos.where({ categoriaId }),
    recorrencias: db.recorrencias.where({ categoriaId }),
  }
}
