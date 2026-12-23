import { useState } from 'react'
import {
  agruparPorTipo,
  buscarCategorias,
  descreverUso,
  listarCategorias,
  type CategoriaComUso,
} from '../categorias'
import { Botao } from '../componentes/Botao'
import { Cabecalho } from '../componentes/Cabecalho'
import { CampoDeBusca } from '../componentes/CampoDeBusca'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Icone } from '../componentes/Icone'
import { Item, LINHA } from '../componentes/Item'
import { Presenca } from '../componentes/Presenca'
import { ResultadoDaBusca } from '../componentes/ResultadoDaBusca'
import { useAnimarLista } from '../useAnimarLista'
import { useConsulta } from '../useConsulta'
import { FolhaDeCategoria } from './FolhaDeCategoria'

export function Categorias() {
  const categorias = useConsulta(listarCategorias)
  /** Sem `categoria`, a folha cria uma nova. */
  const [folha, setFolha] = useState<{ categoria?: CategoriaComUso }>()
  const [busca, setBusca] = useState('')
  const encontradas = buscarCategorias(categorias ?? [], busca)
  const animar = useAnimarLista(categorias, busca)

  return (
    <>
      <Cabecalho titulo="Categorias" voltar={{ para: '/ajustes', rotulo: 'Voltar para Ajustes' }}>
        <Botao variante="texto" onClick={() => setFolha({})}>
          <Icone nome="mais" tamanho={20} />
          Nova
        </Botao>
      </Cabecalho>

      <div className="relative">
        <Presenca className="troca">
          {categorias?.length === 0 && (
            <EstadoVazio
              icone="etiqueta"
              titulo="Nenhum suspeito na lista"
              texto="Mercado, delivery, aquele lazer: crie a primeira categoria para descobrir quem leva o seu dinheiro."
            >
              <Botao onClick={() => setFolha({})}>Criar categoria</Botao>
            </EstadoVazio>
          )}

          {categorias && categorias.length > 0 && (
            <div>
              <p className="mb-2 text-rotulo text-pretty text-apoio">
                Cada uma vale só para entradas ou só para saídas. Toque em uma para editar ou excluir.
              </p>
              <CampoDeBusca valor={busca} aoMudar={setBusca} />
              <ResultadoDaBusca busca={busca} total={encontradas.length} className="py-8" />
              <div className="-mt-2">
                <Presenca className="abre linha" animar={animar}>
                  {agruparPorTipo(encontradas).map(({ tipo, titulo, doTipo }) => (
                    <section key={tipo} aria-label={titulo} className="pt-8">
                      <h2 className="mb-2 text-secao">{titulo}</h2>
                      <ul>
                        <Presenca como="li" className="abre linha" animar={animar}>
                          {doTipo.map((categoria) => (
                            <button key={categoria.id} type="button" className={LINHA} onClick={() => setFolha({ categoria })}>
                              <Item titulo={categoria.nome} detalhe={descreverUso(categoria) || 'Sem uso'} icone="lapis" />
                            </button>
                          ))}
                        </Presenca>
                      </ul>
                    </section>
                  ))}
                </Presenca>
              </div>
            </div>
          )}
        </Presenca>
      </div>

      {categorias && folha && (
        <FolhaDeCategoria
          key={folha.categoria?.id}
          categoria={folha.categoria}
          outras={categorias.filter(({ id, tipo }) => id !== folha.categoria?.id && tipo === folha.categoria?.tipo)}
          aoFechar={() => setFolha(undefined)}
        />
      )}
    </>
  )
}
