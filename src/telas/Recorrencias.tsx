import { useState } from 'react'
import { listarCategorias } from '../categorias'
import { Cabecalho } from '../componentes/Cabecalho'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Item, LINHA } from '../componentes/Item'
import { ValorComSinal } from '../componentes/ValorComSinal'
import type { Recorrencia } from '../db'
import { listarRecorrencias } from '../recorrencias'
import { useConsulta } from '../useConsulta'
import { FolhaDeRecorrencia } from './FolhaDeRecorrencia'

export function Recorrencias() {
  const categorias = useConsulta(listarCategorias)
  const recorrencias = useConsulta(listarRecorrencias)
  const [editada, setEditada] = useState<Recorrencia>()
  const nomes = new Map(categorias?.map(({ id, nome }) => [id, nome]))

  return (
    <>
      <Cabecalho titulo="Recorrências" voltar={{ para: '/ajustes', rotulo: 'Voltar para Ajustes' }} />

      {recorrencias?.length === 0 && (
        <EstadoVazio
          icone="repetir"
          titulo="Nada se repete por aqui"
          texto='Aluguel, salário, aquela assinatura esquecida: ligue "Repetir todo mês" ao lançar.'
        />
      )}

      {categorias && recorrencias && recorrencias.length > 0 && (
        <>
          <p className="mb-2 text-rotulo text-pretty text-apoio">
            Para criar outra, ligue "Repetir todo mês" em um novo lançamento.
          </p>
          <ul>
            {recorrencias.map((recorrencia) => {
              const { id, tipo, valor, categoriaId, descricao, diaDoMes } = recorrencia
              const categoria = nomes.get(categoriaId) ?? ''
              const dia = `Todo dia ${diaDoMes}`
              return (
                <li key={id}>
                  <button type="button" className={LINHA} onClick={() => setEditada(recorrencia)}>
                    <Item titulo={descricao ?? categoria} detalhe={descricao ? `${dia}, ${categoria}` : dia}>
                      <ValorComSinal tipo={tipo} valor={valor} />
                    </Item>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}

      {categorias && editada && (
        <FolhaDeRecorrencia
          key={editada.id}
          recorrencia={editada}
          categorias={categorias}
          aoFechar={() => setEditada(undefined)}
        />
      )}
    </>
  )
}
