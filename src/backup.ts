import * as z from 'zod/mini'
import { erroDoNome } from './categorias'
import { hoje } from './datas'
import { db, type AjusteDoSaldo, type Categoria, type Lancamento, type Recorrencia } from './db'
import { apagarTodosOsRascunhos } from './rascunhos'
import { gerarLancamentos } from './recorrencias'
import { separarPorTipo, type CategoriaSemTipo } from './separacao'

export interface Dados {
  categorias: Categoria[]
  lancamentos: Lancamento[]
  recorrencias: Recorrencia[]
  /** Ausente quando nenhum saldo foi informado. */
  ajusteDoSaldo?: AjusteDoSaldo
}

type DadosDoArquivo = Omit<Dados, 'categorias'> & { categorias: CategoriaSemTipo[] }

const APP = 'FalcaTrust'
const VERSAO = 2

const NAO_E_BACKUP =
  'Esse arquivo não cola: não é um backup do FalcaTrust. Nada foi alterado. Escolha um JSON exportado por aqui.'
const VERSAO_MAIS_NOVA =
  'Esse backup veio do futuro: foi feito em uma versão mais nova do app. Nada foi alterado. Com internet, feche e abra o FalcaTrust para atualizar e tente de novo.'

// O próximo id parte do maior já usado. Com um perto de 2^53, o limite do IndexedDB, não daria para cadastrar mais nada.
const id = z.int().check(z.positive(), z.lte(2 ** 52))
const tipo = z.enum(['entrada', 'saida'])
const valor = z.int().check(z.positive())
const data = z.iso.date()
const texto = z.string().check(z.refine((escrito) => escrito !== '' && escrito === escrito.trim()))

const lancamento = z.object({ id, tipo, valor, data, categoriaId: id, descricao: z.optional(texto) })
const recorrencia = z.object({
  id,
  tipo,
  valor,
  categoriaId: id,
  descricao: z.optional(texto),
  diaDoMes: z.int().check(z.gte(1), z.lte(31)),
  // O mês seguinte a dezembro de 9999 não cabe em AAAA-MM-DD e travaria a geração de todas as recorrências.
  ultimaDataGerada: data.check(z.refine((ultima) => ultima < '9999-12')),
})
const ajusteDoSaldo = z.object({
  mes: z.string().check(z.regex(/^\d{4}-(0[1-9]|1[0-2])$/)),
  valor: z.int(),
})

const comum = {
  app: z.literal(APP),
  exportadoEm: data,
  lancamentos: z.array(lancamento).check(z.refine(idsUnicos)),
  recorrencias: z.array(recorrencia).check(z.refine(idsUnicos)),
  // Opcional porque os primeiros backups não tinham saldo.
  ajusteDoSaldo: z.optional(ajusteDoSaldo),
}

const formato = z
  .union([
    // Na versão 1, a categoria não tinha tipo e valia para os dois.
    z.object({ ...comum, versao: z.literal(1), categorias: z.array(z.object({ id, nome: texto })) }),
    z.object({ ...comum, versao: z.literal(VERSAO), categorias: z.array(z.object({ id, tipo, nome: texto })) }),
  ])
  .check(
    z.refine(({ categorias }) => idsUnicos(categorias)),
    z.refine(({ categorias }) => nomesUnicos(categorias)),
    z.refine(categoriasServem),
  )

const formatoMaisNovo = z.object({ app: z.literal(APP), versao: z.int().check(z.gt(VERSAO)) })

/** Conteúdo do arquivo de backup. */
export function montarArquivo(dados: Dados, exportadoEm: string): string {
  return JSON.stringify({ app: APP, versao: VERSAO, exportadoEm, ...dados })
}

/** Confere o arquivo inteiro. Devolve os dados prontos para gravar, ou o erro que impede de usá-lo. */
export function lerArquivo(conteudo: string): { dados: Dados } | { erro: string } {
  const json = lerJson(conteudo)
  if (z.safeParse(formatoMaisNovo, json).success) return { erro: VERSAO_MAIS_NOVA }

  const resultado = z.safeParse(formato, json)
  if (!resultado.success) return { erro: NAO_E_BACKUP }

  return { dados: { ...separarPorTipo(resultado.data), ajusteDoSaldo: resultado.data.ajusteDoSaldo } }
}

/** Baixa um arquivo com todos os dados. */
export async function exportarDados(): Promise<void> {
  const { ajusteDoSaldo, ...registros } = await listarTudo()
  // O que uma aba na versão antiga acabou de gravar tornaria o arquivo inválido.
  const dados = { ...separarPorTipo(registros), ajusteDoSaldo }
  const exportadoEm = hoje()
  baixar(`falcatrust-${exportadoEm}.json`, montarArquivo(dados, exportadoEm))
}

/** Apaga tudo o que está no aparelho e grava os dados no lugar. Se falhar, nada muda. */
export async function importarDados({ categorias, lancamentos, recorrencias, ajusteDoSaldo }: Dados): Promise<void> {
  await db.transaction('rw', db.categorias, db.lancamentos, db.recorrencias, db.ajusteDoSaldo, async () => {
    await db.categorias.clear()
    await db.lancamentos.clear()
    await db.recorrencias.clear()
    await db.ajusteDoSaldo.clear()
    await db.categorias.bulkAdd(categorias)
    await db.lancamentos.bulkAdd(lancamentos)
    await db.recorrencias.bulkAdd(recorrencias)
    if (ajusteDoSaldo) await db.ajusteDoSaldo.add(ajusteDoSaldo)
  })
  // Os ids agora são os do arquivo, e um rascunho apareceria em outro registro.
  apagarTodosOsRascunhos()
  // Os dados já entraram. Se falhar, a geração roda de novo quando o app for aberto.
  await gerarLancamentos().catch(reportError)
}

function lerJson(conteudo: string): unknown {
  try {
    return JSON.parse(conteudo)
  } catch {
    return undefined
  }
}

function idsUnicos(registros: { id: number }[]): boolean {
  return new Set(registros.map(({ id }) => id)).size === registros.length
}

/** Entre as do mesmo tipo ou, na versão 1, entre todas. */
function nomesUnicos(categorias: CategoriaSemTipo[]): boolean {
  return categorias.every(({ tipo, nome }, indice) => {
    const seguintes = categorias.slice(indice + 1)
    return !erroDoNome(nome, seguintes.filter((outra) => outra.tipo === tipo))
  })
}

/** Cada registro aponta para uma categoria do tipo dele ou, na versão 1, para qualquer uma que exista. */
function categoriasServem({ categorias, lancamentos, recorrencias }: DadosDoArquivo): boolean {
  const porId = new Map(categorias.map((categoria) => [categoria.id, categoria]))
  return [...lancamentos, ...recorrencias].every(({ tipo, categoriaId }) => {
    const categoria = porId.get(categoriaId)
    return categoria !== undefined && (categoria.tipo ?? tipo) === tipo
  })
}

/** Lê em uma só transação, para o arquivo não misturar o antes e o depois de uma gravação. */
function listarTudo(): Promise<Dados> {
  return db.transaction('r', db.categorias, db.lancamentos, db.recorrencias, db.ajusteDoSaldo, async () => ({
    categorias: await db.categorias.toArray(),
    lancamentos: await db.lancamentos.toArray(),
    recorrencias: await db.recorrencias.toArray(),
    ajusteDoSaldo: await db.ajusteDoSaldo.toCollection().first(),
  }))
}

function baixar(nome: string, conteudo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.click()
  // Alguns navegadores só leem o endereço depois do clique, e revogar na hora cancelaria o download.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
