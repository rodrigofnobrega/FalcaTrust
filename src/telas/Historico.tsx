import { useState } from 'react'
import { listarCategorias } from '../categorias'
import { Cabecalho } from '../componentes/Cabecalho'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Item, LINHA } from '../componentes/Item'
import { ValorComSinal } from '../componentes/ValorComSinal'
import type { Lancamento } from '../db'
import { listarLancamentos } from '../lancamentos'
import { useConsulta } from '../useConsulta'
import { BotaoLancar } from './BotaoLancar'
import { FolhaDeLancamento } from './FolhaDeLancamento'

export function Historico() {
  const categorias = useConsulta(listarCategorias)
  const lancamentos = useConsulta(listarLancamentos)
  const [editado, setEditado] = useState<Lancamento>()
  const nomes = new Map(categorias?.map(({ id, nome }) => [id, nome]))

  return (
    <>
      <Cabecalho titulo="Histórico" />

      {lancamentos?.length === 0 && (
        <EstadoVazio
          icone="historico"
          titulo="Ficha limpa, por enquanto"
          texto="Tudo o que você lançar aparece aqui. Toque em Lançar para começar."
        />
      )}

      {categorias && lancamentos && lancamentos.length > 0 && (
        <ul>
          {lancamentos.map((lancamento) => {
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
