import { useState } from 'react'
import { descreverUso, listarCategorias, type CategoriaComUso } from '../categorias'
import { Botao } from '../componentes/Botao'
import { Cabecalho } from '../componentes/Cabecalho'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Icone } from '../componentes/Icone'
import { Item, LINHA } from '../componentes/Item'
import { useConsulta } from '../useConsulta'
import { FolhaDeCategoria } from './FolhaDeCategoria'

export function Categorias() {
  const categorias = useConsulta(listarCategorias)
  /** Sem `categoria`, a folha cria uma nova. */
  const [folha, setFolha] = useState<{ categoria?: CategoriaComUso }>()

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
            Valem para entradas e saídas. Toque em uma para renomear ou excluir.
          </p>
          <ul>
            {categorias.map((categoria) => (
              <li key={categoria.id}>
                <button type="button" className={LINHA} onClick={() => setFolha({ categoria })}>
                  <Item titulo={categoria.nome} detalhe={descreverUso(categoria) || 'Sem uso'} icone="lapis" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {categorias && folha && (
        <FolhaDeCategoria
          key={folha.categoria?.id}
          categoria={folha.categoria}
          outras={categorias.filter(({ id }) => id !== folha.categoria?.id)}
          aoFechar={() => setFolha(undefined)}
        />
      )}
    </>
  )
}
