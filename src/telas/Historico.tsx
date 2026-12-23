import { useRef, useState } from 'react'
import { listarCategorias, trocarTipo } from '../categorias'
import { Botao } from '../componentes/Botao'
import { Cabecalho } from '../componentes/Cabecalho'
import { Campo } from '../componentes/Campo'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Item, LINHA } from '../componentes/Item'
import { Presenca } from '../componentes/Presenca'
import { Segmentado } from '../componentes/Segmentado'
import { ValorComSinal } from '../componentes/ValorComSinal'
import type { Lancamento } from '../db'
import { agruparPorDia, estaFiltrando, filtrarLancamentos, rotuloDoDia, SEM_FILTRO, type Filtro } from '../historico'
import { listarLancamentos } from '../lancamentos'
import { useAnimarLista } from '../useAnimarLista'
import { useConsulta } from '../useConsulta'
import { BotaoDeCategoria, FolhaDeEscolha } from './EscolhaDeCategoria'
import { FolhaDeLancamento } from './FolhaDeLancamento'

const TIPOS: { valor: Filtro['tipo']; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'entrada', texto: 'Entradas' },
  { valor: 'saida', texto: 'Saídas' },
]

/** Quanto cada parte costuma ocupar, em px, para a barra de rolagem não mudar de tamanho conforme os dias são desenhados. */
const ALTURA_DO_TITULO = 44
const ALTURA_DO_ITEM = 62

export function Historico() {
  const categorias = useConsulta(listarCategorias)
  const lancamentos = useConsulta(listarLancamentos)
  const [filtro, setFiltro] = useState(SEM_FILTRO)
  const [editado, setEditado] = useState<Lancamento>()
  const [escolhendo, setEscolhendo] = useState(false)
  const campoCategoria = useRef<HTMLButtonElement>(null)
  const nomes = new Map(categorias?.map(({ id, nome }) => [id, nome]))
  const encontrados = filtrarLancamentos(lancamentos ?? [], filtro)
  const animar = useAnimarLista(lancamentos, filtro)

  function limparFiltros() {
    setFiltro(SEM_FILTRO)
    // O botão some junto com os filtros e levaria o foco embora.
    campoCategoria.current?.focus()
  }

  return (
    <>
      <Cabecalho titulo="Histórico" />

      <div className="relative">
        <Presenca className="troca">
          {lancamentos?.length === 0 && (
            <EstadoVazio
              icone="historico"
              titulo="Ficha limpa, por enquanto"
              texto="Tudo o que você lançar aparece aqui, dia por dia. Toque em Lançar para começar."
            />
          )}

          {categorias && lancamentos && lancamentos.length > 0 && (
            <div>
              <div className="grid gap-3">
                <Segmentado
                  rotulo="Tipo"
                  opcoes={TIPOS}
                  valor={filtro.tipo}
                  aoMudar={(tipo) => setFiltro(trocarTipo(filtro, tipo, categorias))}
                />
                <Campo rotulo="Categoria">
                  {(controle) => (
                    <BotaoDeCategoria
                      {...controle}
                      ref={campoCategoria}
                      escolhida={nomes.get(filtro.categoriaId!)}
                      onClick={() => setEscolhendo(true)}
                    />
                  )}
                </Campo>
              </div>

              <Presenca className="abre">
                {estaFiltrando(filtro) && (
                  <div className="-ml-3 flex pt-2">
                    <Botao variante="texto" onClick={limparFiltros}>
                      Limpar filtros
                    </Botao>
                  </div>
                )}
              </Presenca>

              <div className="relative">
                <Presenca className="troca">
                  {encontrados.length === 0 ? (
                    <EstadoVazio
                      key="vazio"
                      icone="historico"
                      titulo="Nenhum suspeito encontrado"
                      texto="Nada combina com esses filtros. Troque ou limpe um deles."
                    />
                  ) : (
                    <div key="dias">
                      <Presenca className="abre linha" animar={animar}>
                        {agruparPorDia(encontrados).map(([data, doDia]) => (
                          <section
                            key={data}
                            // Os dias fora da vista não são desenhados, para a lista longa deslizar sem engasgar.
                            // A folga em volta é do contorno de foco, que esse recorte cortaria.
                            className="-mx-4 -mb-1 px-4 pb-1 [content-visibility:auto]"
                            style={{ containIntrinsicBlockSize: `auto ${ALTURA_DO_TITULO + doDia.length * ALTURA_DO_ITEM}px` }}
                          >
                            <h2 className="pt-5 pb-1 text-rotulo font-semibold text-apoio">{rotuloDoDia(data)}</h2>
                            <ul>
                              <Presenca como="li" className="abre linha" animar={animar}>
                                {doDia.map((lancamento) => {
                                  const { id, tipo, valor, categoriaId, descricao } = lancamento
                                  const categoria = nomes.get(categoriaId) ?? ''
                                  return (
                                    <button key={id} type="button" className={LINHA} onClick={() => setEditado(lancamento)}>
                                      <Item titulo={descricao ?? categoria} detalhe={descricao && categoria}>
                                        <ValorComSinal tipo={tipo} valor={valor} />
                                      </Item>
                                    </button>
                                  )
                                })}
                              </Presenca>
                            </ul>
                          </section>
                        ))}
                      </Presenca>
                    </div>
                  )}
                </Presenca>
              </div>
            </div>
          )}
        </Presenca>
      </div>

      {categorias && escolhendo && (
        <FolhaDeEscolha
          categorias={categorias.filter(({ tipo }) => filtro.tipo === 'todos' || filtro.tipo === tipo)}
          escolhida={filtro.categoriaId}
          aoEscolher={(categoriaId) => setFiltro({ ...filtro, categoriaId })}
          aoEscolherTodas={() => setFiltro({ ...filtro, categoriaId: undefined })}
          aoFechar={() => {
            setEscolhendo(false)
            campoCategoria.current?.focus()
          }}
        />
      )}

      {categorias && editado && (
        <FolhaDeLancamento
          key={editado.id}
          lancamento={editado}
          categorias={categorias}
          aoFechar={() => setEditado(undefined)}
        />
      )}
    </>
  )
}
