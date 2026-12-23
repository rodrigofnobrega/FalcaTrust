import { useRef, useState } from 'react'
import { agruparPorTipo, listarCategorias, trocarTipo } from '../categorias'
import { Botao } from '../componentes/Botao'
import { Cabecalho } from '../componentes/Cabecalho'
import { Campo } from '../componentes/Campo'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Item, LINHA } from '../componentes/Item'
import { Segmentado } from '../componentes/Segmentado'
import { Select } from '../componentes/Select'
import { ValorComSinal } from '../componentes/ValorComSinal'
import type { Lancamento } from '../db'
import { agruparPorDia, estaFiltrando, filtrarLancamentos, rotuloDoDia, SEM_FILTRO, type Filtro } from '../historico'
import { listarLancamentos } from '../lancamentos'
import { useConsulta } from '../useConsulta'
import { BotaoLancar } from './BotaoLancar'
import { FolhaDeLancamento } from './FolhaDeLancamento'

const TIPOS: { valor: Filtro['tipo']; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'entrada', texto: 'Entradas' },
  { valor: 'saida', texto: 'Saídas' },
]

const TODAS = 'todas'

export function Historico() {
  const categorias = useConsulta(listarCategorias)
  const lancamentos = useConsulta(listarLancamentos)
  const [filtro, setFiltro] = useState(SEM_FILTRO)
  const [editado, setEditado] = useState<Lancamento>()
  const campoCategoria = useRef<HTMLSelectElement>(null)
  const nomes = new Map(categorias?.map(({ id, nome }) => [id, nome]))
  const encontrados = filtrarLancamentos(lancamentos ?? [], filtro)

  function limparFiltros() {
    setFiltro(SEM_FILTRO)
    // O botão some junto com os filtros e levaria o foco embora.
    campoCategoria.current?.focus()
  }

  return (
    <>
      <Cabecalho titulo="Histórico" />

      {lancamentos?.length === 0 && (
        <EstadoVazio
          icone="historico"
          titulo="Ficha limpa, por enquanto"
          texto="Tudo o que você lançar aparece aqui, dia por dia. Toque em Lançar para começar."
        />
      )}

      {categorias && lancamentos && lancamentos.length > 0 && (
        <>
          <div className="grid gap-3">
            <Segmentado
              rotulo="Tipo"
              opcoes={TIPOS}
              valor={filtro.tipo}
              aoMudar={(tipo) => setFiltro(trocarTipo(filtro, tipo, categorias))}
            />
            <Campo rotulo="Categoria">
              {(controle) => (
                <Select
                  {...controle}
                  ref={campoCategoria}
                  convite="Escolha a categoria"
                  value={filtro.categoriaId ?? TODAS}
                  onChange={({ target: { value } }) =>
                    setFiltro({ ...filtro, categoriaId: value === TODAS ? undefined : Number(value) })
                  }
                >
                  <option value={TODAS}>Todas as categorias</option>
                  {agruparPorTipo(categorias)
                    .filter(({ tipo }) => filtro.tipo === 'todos' || filtro.tipo === tipo)
                    .map(({ tipo, titulo, doTipo }) => (
                      <optgroup key={tipo} label={titulo}>
                        {doTipo.map(({ id, nome }) => (
                          <option key={id} value={id}>
                            {nome}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                </Select>
              )}
            </Campo>
          </div>

          {estaFiltrando(filtro) && (
            <div className="mt-2 -ml-3 flex">
              <Botao variante="texto" onClick={limparFiltros}>
                Limpar filtros
              </Botao>
            </div>
          )}

          {encontrados.length === 0 && (
            <EstadoVazio
              icone="historico"
              titulo="Nenhum suspeito encontrado"
              texto="Nada combina com esses filtros. Troque ou limpe um deles."
            />
          )}

          {agruparPorDia(encontrados).map(([data, doDia]) => (
            <section key={data}>
              <h2 className="pt-5 pb-1 text-rotulo font-semibold text-apoio">{rotuloDoDia(data)}</h2>
              <ul>
                {doDia.map((lancamento) => {
                  const { id, tipo, valor, categoriaId, descricao } = lancamento
                  const categoria = nomes.get(categoriaId) ?? ''
                  return (
                    <li key={id}>
                      <button type="button" className={LINHA} onClick={() => setEditado(lancamento)}>
                        <Item titulo={descricao ?? categoria} detalhe={descricao && categoria}>
                          <ValorComSinal tipo={tipo} valor={valor} />
                        </Item>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </>
      )}

      <BotaoLancar />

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
