import { useRef, useState } from 'react'
import { comANova } from '../categorias'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { Icone } from '../componentes/Icone'
import { Select } from '../componentes/Select'
import type { Categoria, Tipo } from '../db'
import { FolhaDeCategoria } from './FolhaDeCategoria'

interface Props {
  categorias: Categoria[]
  /** Só aparecem as categorias dele, e a nova já nasce com ele. */
  tipo: Tipo
  valor?: number
  erro?: string
  aoMudar: (categoriaId: number) => void
}

/**
 * Campo Categoria com a criação de uma nova. A folha vem separada porque precisa ficar fora da
 * folha do formulário: no React, o envio e o fechamento dela subiriam até ele.
 */
export function useCampoDeCategoria({ categorias, tipo, valor, erro, aoMudar }: Props) {
  const controleAtual = useRef<HTMLElement | null>(null)
  const [criando, setCriando] = useState(false)
  const [nova, setNova] = useState<Categoria>()
  const opcoes = comANova(categorias, nova).filter((categoria) => categoria.tipo === tipo)

  function guardarControle(elemento: HTMLElement | null) {
    controleAtual.current = elemento
  }

  function escolherNova(categoria: Categoria) {
    setNova(categoria)
    aoMudar(categoria.id)
  }

  const campo = (
    <div className="grid gap-1">
      <Campo rotulo="Categoria" erro={erro}>
        {(controle) =>
          opcoes.length > 0 ? (
            <Select
              {...controle}
              ref={guardarControle}
              convite="Quem levou?"
              value={valor ?? ''}
              onChange={(evento) => aoMudar(Number(evento.target.value))}
            >
              {opcoes.map(({ id, nome }) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}
            </Select>
          ) : (
            <button
              {...controle}
              ref={guardarControle}
              type="button"
              aria-label="Categoria: criar a primeira"
              onClick={() => setCriando(true)}
              className={`flex items-center justify-between gap-2 text-left font-semibold text-ativo ${controle.className}`}
            >
              Criar a primeira
              <Icone nome="mais" tamanho={20} />
            </button>
          )
        }
      </Campo>
      {opcoes.length > 0 && (
        <div className="-ml-3 justify-self-start">
          <Botao variante="texto" onClick={() => setCriando(true)}>
            <Icone nome="mais" tamanho={20} />
            Nova categoria
          </Botao>
        </div>
      )}
    </div>
  )

  const folha = criando && (
    <FolhaDeCategoria
      tipoDaNova={tipo}
      outras={opcoes}
      aoSalvar={escolherNova}
      aoFechar={() => {
        setCriando(false)
        controleAtual.current?.focus()
      }}
    />
  )

  return { campo, folha }
}
