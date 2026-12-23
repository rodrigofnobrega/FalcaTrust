import * as z from 'zod/mini'
import { erroDoNome } from './categorias'
import { hoje } from './datas'
import { db, type AjusteDoSaldo, type Categoria, type Lancamento, type Recorrencia } from './db'
import { gerarLancamentos } from './recorrencias'

export interface Dados {
  categorias: Categoria[]
  lancamentos: Lancamento[]
  recorrencias: Recorrencia[]
  /** Ausente quando nenhum saldo foi informado. */
  ajusteDoSaldo?: AjusteDoSaldo
}

const APP = 'FalcaTrust'
const VERSAO = 1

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

const categoria = z.object({ id, nome: texto })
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

const formato = z
  .object({
    app: z.literal(APP),
    versao: z.literal(VERSAO),
    exportadoEm: data,
    categorias: z.array(categoria).check(z.refine(idsUnicos), z.refine(nomesUnicos)),
    lancamentos: z.array(lancamento).check(z.refine(idsUnicos)),
    recorrencias: z.array(recorrencia).check(z.refine(idsUnicos)),
    // Opcional porque os primeiros backups não tinham saldo.
    ajusteDoSaldo: z.optional(ajusteDoSaldo),
  })
  .check(z.refine(categoriasExistem))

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

  const { categorias, lancamentos, recorrencias, ajusteDoSaldo } = resultado.data
  return { dados: { categorias, lancamentos, recorrencias, ajusteDoSaldo } }
}

/** Baixa um arquivo com todos os dados. */
export async function exportarDados(): Promise<void> {
  const dados = await listarTudo()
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

function nomesUnicos(categorias: Categoria[]): boolean {
  return categorias.every(({ nome }, indice) => !erroDoNome(nome, categorias.slice(indice + 1)))
}

function categoriasExistem({ categorias, lancamentos, recorrencias }: Dados): boolean {
  const ids = new Set(categorias.map(({ id }) => id))
  return [...lancamentos, ...recorrencias].every(({ categoriaId }) => ids.has(categoriaId))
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
