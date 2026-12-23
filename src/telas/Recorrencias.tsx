import { useState } from 'react'
import { listarCategorias } from '../categorias'
import { Botao } from '../componentes/Botao'
import { Cabecalho } from '../componentes/Cabecalho'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Icone } from '../componentes/Icone'
import { Item, LINHA } from '../componentes/Item'
import { Presenca } from '../componentes/Presenca'
import { ValorComSinal } from '../componentes/ValorComSinal'
import type { Recorrencia } from '../db'
import { listarRecorrencias } from '../recorrencias'
import { useAnimarLista } from '../useAnimarLista'
import { useConsulta } from '../useConsulta'
import { FolhaDeRecorrencia } from './FolhaDeRecorrencia'

export function Recorrencias() {
  const categorias = useConsulta(listarCategorias)
  const recorrencias = useConsulta(listarRecorrencias)
  /** Sem `recorrencia`, a folha cria uma nova. */
  const [folha, setFolha] = useState<{ recorrencia?: Recorrencia }>()
  const nomes = new Map(categorias?.map(({ id, nome }) => [id, nome]))
  const animar = useAnimarLista(recorrencias)

  return (
    <>
      <Cabecalho titulo="Recorrências" voltar={{ para: '/ajustes', rotulo: 'Voltar para Ajustes' }}>
        <Botao variante="texto" onClick={() => setFolha({})}>
          <Icone nome="mais" tamanho={20} />
          Nova
        </Botao>
      </Cabecalho>

      <div className="relative">
        <Presenca className="troca">
          {recorrencias?.length === 0 && (
            <EstadoVazio
              icone="repetir"
              titulo="Nada se repete por aqui"
              texto='Aluguel, salário, aquela assinatura esquecida: cadastre aqui ou ligue "Repetir todo mês" ao lançar.'
            >
              <Botao onClick={() => setFolha({})}>Criar recorrência</Botao>
            </EstadoVazio>
          )}

          {categorias && recorrencias && recorrencias.length > 0 && (
            <div>
              <p className="mb-2 text-rotulo text-pretty text-apoio">Toque em uma para editar ou excluir.</p>
              <ul>
                <Presenca como="li" className="abre linha" animar={animar}>
                  {recorrencias.map((recorrencia) => {
                    const { id, tipo, valor, categoriaId, descricao, diaDoMes } = recorrencia
                    const categoria = nomes.get(categoriaId) ?? ''
                    const dia = `Todo dia ${diaDoMes}`
                    return (
                      <button key={id} type="button" className={LINHA} onClick={() => setFolha({ recorrencia })}>
                        <Item titulo={descricao ?? categoria} detalhe={descricao ? `${dia}, ${categoria}` : dia}>
                          <ValorComSinal tipo={tipo} valor={valor} />
                        </Item>
                      </button>
                    )
                  })}
                </Presenca>
              </ul>
            </div>
          )}
        </Presenca>
      </div>

      {categorias && folha && (
        <FolhaDeRecorrencia
          key={folha.recorrencia?.id}
          recorrencia={folha.recorrencia}
          categorias={categorias}
          aoFechar={() => setFolha(undefined)}
        />
      )}
    </>
  )
}
