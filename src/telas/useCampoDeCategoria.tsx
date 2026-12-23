import { useRef, useState } from 'react'
import { comANova } from '../categorias'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { Icone } from '../componentes/Icone'
import { Presenca } from '../componentes/Presenca'
import type { Categoria, Tipo } from '../db'
import { BotaoDeCategoria, FolhaDeEscolha } from './EscolhaDeCategoria'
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
 * Campo Categoria com a escolha e a criação de uma nova. As folhas vêm separadas porque precisam ficar fora da
 * folha do formulário: no React, o envio e o fechamento delas subiriam até ele.
 */
export function useCampoDeCategoria({ categorias, tipo, valor, erro, aoMudar }: Props) {
  const controleAtual = useRef<HTMLElement | null>(null)
  const [criando, setCriando] = useState(false)
  const [escolhendo, setEscolhendo] = useState(false)
  const [nova, setNova] = useState<Categoria>()
  const opcoes = comANova(categorias, nova).filter((categoria) => categoria.tipo === tipo)

  function guardarControle(elemento: HTMLElement | null) {
    controleAtual.current = elemento
  }

  function devolverFoco() {
    controleAtual.current?.focus()
  }

  function escolherNova(categoria: Categoria) {
    setNova(categoria)
    aoMudar(categoria.id)
  }

  const campo = (
    <div className="flex flex-col gap-1">
      <Campo rotulo="Categoria" erro={erro}>
        {(controle) =>
          opcoes.length > 0 ? (
            <BotaoDeCategoria
              {...controle}
              ref={guardarControle}
              convite="Quem levou?"
              escolhida={opcoes.find(({ id }) => id === valor)?.nome}
              onClick={() => setEscolhendo(true)}
            />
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
      <Presenca className="abre -mt-1 *:*:mt-1">
        {opcoes.length > 0 && (
          <div className="-ml-3 flex">
            <Botao variante="texto" onClick={() => setCriando(true)}>
              <Icone nome="mais" tamanho={20} />
              Nova categoria
            </Botao>
          </div>
        )}
      </Presenca>
    </div>
  )

  const folha = (
    <>
      {escolhendo && (
        <FolhaDeEscolha
          categorias={opcoes}
          escolhida={valor}
          aoEscolher={aoMudar}
          aoFechar={() => {
            setEscolhendo(false)
            devolverFoco()
          }}
        />
      )}
      {criando && (
        <FolhaDeCategoria
          tipoDaNova={tipo}
          outras={opcoes}
          aoSalvar={escolherNova}
          aoFechar={() => {
            setCriando(false)
            devolverFoco()
          }}
        />
      )}
    </>
  )

  return { campo, folha }
}
