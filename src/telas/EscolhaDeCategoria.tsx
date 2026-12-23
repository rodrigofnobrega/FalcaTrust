import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent } from 'react'
import { agruparPorTipo, buscarCategorias, descreverResultado } from '../categorias'
import { CampoDeBusca } from '../componentes/CampoDeBusca'
import { Folha } from '../componentes/Folha'
import { Icone } from '../componentes/Icone'
import type { Categoria } from '../db'

const TODAS = 'Todas as categorias'

interface PropsDoBotao extends ComponentProps<'button'> {
  /** A categoria escolhida, ou ausente se não houver. */
  escolhida?: string
  /** Mostrado sem escolha. */
  convite?: string
}

/** Botão com aparência de campo que mostra a categoria escolhida e abre a folha de escolha. */
export function BotaoDeCategoria({ escolhida, convite = TODAS, className, ...props }: PropsDoBotao) {
  const texto = escolhida ?? convite
  const semEscolha = !escolhida && convite !== TODAS

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      // O rótulo do campo esconderia do leitor de tela a categoria escolhida.
      aria-label={`Categoria: ${texto}`}
      className={`flex items-center justify-between gap-2 py-2 text-left ${className}`}
      {...props}
    >
      <span className={`min-w-0 wrap-anywhere ${semEscolha ? 'text-apoio' : ''}`}>{texto}</span>
      <Icone nome="abaixo" tamanho={20} />
    </button>
  )
}

interface PropsDaFolha {
  categorias: Categoria[]
  escolhida?: number
  aoEscolher: (categoriaId: number) => void
  /** Presente no filtro, que também oferece todas e separa as categorias por tipo. */
  aoEscolherTodas?: () => void
  aoFechar: () => void
}

export function FolhaDeEscolha({ categorias, escolhida, aoEscolher, aoEscolherTodas, aoFechar }: PropsDaFolha) {
  const folha = useRef<HTMLDialogElement>(null)
  const conteudo = useRef<HTMLDivElement>(null)
  const resultados = useRef<HTMLDivElement>(null)
  const idDosGrupos = useId()
  const [busca, setBusca] = useState('')
  // No toque, o foco na busca abriria o teclado por cima da lista antes de a pessoa pedir.
  const [comMouse] = useState(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  const encontradas = buscarCategorias(categorias, busca)
  const comTodas = aoEscolherTodas !== undefined && !busca.trim()
  const escolhidaAVista = encontradas.some(({ id }) => id === escolhida)
  // Só uma opção entra na ordem do Tab; as setas levam às outras.
  const comTab = escolhidaAVista || comTodas ? escolhida : encontradas[0]?.id

  // Guarda a altura da lista completa, para a folha não pular a cada letra.
  useEffect(() => {
    const lista = resultados.current!
    lista.style.minHeight = `${lista.offsetHeight}px`
  }, [])

  function buscar(texto: string) {
    setBusca(texto)
    folha.current?.scrollTo(0, 0)
  }

  function escolher(aplicar: () => void) {
    aplicar()
    folha.current?.close()
  }

  function navegar(evento: KeyboardEvent) {
    const opcoes = [...resultados.current!.querySelectorAll<HTMLElement>('[role="option"]')]
    const campo = conteudo.current!.querySelector('input')!
    const destino = destinoDaTecla(evento.key, evento.target as HTMLElement, campo, opcoes)
    if (!destino) return
    evento.preventDefault()
    destino.focus()
  }

  function opcao(id: number | undefined, nome: string, aoClicar: () => void) {
    return (
      <button
        key={id ?? TODAS}
        type="button"
        role="option"
        aria-selected={id === escolhida}
        tabIndex={id === comTab ? 0 : -1}
        data-foco={!comMouse && id === comTab ? true : undefined}
        onClick={() => escolher(aoClicar)}
        className="flex min-h-12 w-full scroll-mt-28 items-center justify-between gap-3 rounded-base px-3 py-2 text-left wrap-anywhere transition-colors duration-(--tempo-toque) ease-troca hover:bg-superficie focus-visible:-outline-offset-2 aria-selected:font-semibold aria-selected:text-ativo"
      >
        <span className="min-w-0">{nome}</span>
      </button>
    )
  }

  const daCategoria = ({ id, nome }: Categoria) => opcao(id, nome, () => aoEscolher(id))

  return (
    <Folha ref={folha} titulo="Escolher categoria" aoFechar={aoFechar}>
      <div ref={conteudo} onKeyDown={navegar}>
        <div className="sticky -top-3 -mt-3 bg-fundo pt-3 pb-2">
          <CampoDeBusca valor={busca} aoMudar={buscar} data-foco={comMouse ? true : undefined} />
        </div>
        <div ref={resultados}>
          <p role="status" className={encontradas.length > 0 || !busca.trim() ? 'sr-only' : 'py-4 text-center text-pretty text-apoio'}>
            {busca.trim() && descreverResultado(encontradas.length)}
          </p>
          <div role="listbox" aria-label="Categorias" className="-mx-3">
            {comTodas && opcao(undefined, TODAS, aoEscolherTodas)}
            {aoEscolherTodas
              ? agruparPorTipo(encontradas).map(({ tipo, titulo, doTipo }) => (
                  <div key={tipo} role="group" aria-labelledby={`${idDosGrupos}-${tipo}`}>
                    <div id={`${idDosGrupos}-${tipo}`} className="px-3 pt-3 pb-1 text-rotulo font-semibold text-apoio">
                      {titulo}
                    </div>
                    {doTipo.map(daCategoria)}
                  </div>
                ))
              : encontradas.map(daCategoria)}
          </div>
        </div>
      </div>
    </Folha>
  )
}

/** Para onde a tecla leva o foco, ou nada se ela não navega a partir dali. */
function destinoDaTecla(tecla: string, origem: HTMLElement, campo: HTMLElement, opcoes: HTMLElement[]) {
  if (origem === campo) return tecla === 'ArrowDown' || tecla === 'Enter' ? opcoes[0] : undefined

  const atual = opcoes.indexOf(origem)
  if (atual < 0) return
  if (tecla === 'ArrowDown') return opcoes[atual + 1] ?? origem
  if (tecla === 'ArrowUp') return opcoes[atual - 1] ?? campo
  if (tecla === 'Home') return opcoes[0]
  if (tecla === 'End') return opcoes.at(-1)
}
