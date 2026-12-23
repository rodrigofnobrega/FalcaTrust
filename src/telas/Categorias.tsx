import { useState } from 'react'
import {
  agruparPorTipo,
  buscarCategorias,
  descreverResultado,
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
import { useConsulta } from '../useConsulta'
import { FolhaDeCategoria } from './FolhaDeCategoria'

export function Categorias() {
  const categorias = useConsulta(listarCategorias)
  /** Sem `categoria`, a folha cria uma nova. */
  const [folha, setFolha] = useState<{ categoria?: CategoriaComUso }>()
  const [busca, setBusca] = useState('')
  const encontradas = buscarCategorias(categorias ?? [], busca)

  return (
    <>
      <Cabecalho titulo="Categorias" voltar={{ para: '/ajustes', rotulo: 'Voltar para Ajustes' }}>
        <Botao variante="texto" onClick={() => setFolha({})}>
          <Icone nome="mais" tamanho={20} />
          Nova
        </Botao>
      </Cabecalho>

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
        <>
          <p className="mb-2 text-rotulo text-pretty text-apoio">
            Cada uma vale só para entradas ou só para saídas. Toque em uma para editar ou excluir.
          </p>
          <CampoDeBusca valor={busca} aoMudar={setBusca} />
          <p role="status" className={encontradas.length > 0 || !busca.trim() ? 'sr-only' : 'py-8 text-center text-pretty text-apoio'}>
            {busca.trim() && descreverResultado(encontradas.length)}
          </p>
          {agruparPorTipo(encontradas).map(({ tipo, titulo, doTipo }) => (
            <section key={tipo} aria-label={titulo} className="mt-8 first-of-type:mt-6">
              <h2 className="mb-2 text-secao">{titulo}</h2>
              <ul>
                {doTipo.map((categoria) => (
                  <li key={categoria.id}>
                    <button type="button" className={LINHA} onClick={() => setFolha({ categoria })}>
                      <Item titulo={categoria.nome} detalhe={descreverUso(categoria) || 'Sem uso'} icone="lapis" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}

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
