import { useRef, useState, type SubmitEvent } from 'react'
import { descreverUso, erroDaExclusao, excluirCategoria, salvarCategoria, type CategoriaComUso } from '../categorias'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { Confirmacao } from '../componentes/Confirmacao'
import { Folha } from '../componentes/Folha'
import { Select } from '../componentes/Select'
import type { Categoria } from '../db'

interface Props {
  /** Ausente ao criar uma nova. */
  categoria?: CategoriaComUso
  outras: Categoria[]
  aoSalvar?: (salva: Categoria) => void
  aoFechar: () => void
}

export function FolhaDeCategoria({ categoria, outras, aoSalvar, aoFechar }: Props) {
  const folha = useRef<HTMLDialogElement>(null)
  const campoNome = useRef<HTMLInputElement>(null)
  const gravando = useRef(false)
  const [nome, setNome] = useState(categoria?.nome ?? '')
  const [erro, setErro] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState(false)

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    // Um toque duplo tentaria criar de novo e acusaria o nome repetido.
    if (gravando.current || !folha.current?.open) return
    gravando.current = true

    try {
      const resultado = await salvarCategoria(nome, categoria?.id)
      if (typeof resultado === 'string') {
        setErro(resultado)
        campoNome.current?.focus()
        return
      }
      aoSalvar?.({ id: resultado, nome: nome.trim() })
      folha.current?.close()
    } finally {
      gravando.current = false
    }
  }

  function pedirExclusao(emUso: boolean) {
    // Sem outra categoria não há destino para escolher, então nem abre a confirmação.
    if (outras.length === 0 && emUso) return setErro(erroDaExclusao(emUso, outras))
    setExcluindo(true)
  }

  return (
    <>
      <Folha ref={folha} titulo={categoria ? 'Editar categoria' : 'Nova categoria'} aoFechar={aoFechar}>
        <form noValidate onSubmit={salvar}>
          <Campo rotulo="Nome" erro={erro}>
            {(controle) => (
              <input
                {...controle}
                ref={campoNome}
                data-foco
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                maxLength={30}
                autoComplete="off"
                placeholder="Ex.: Boletos misteriosos"
              />
            )}
          </Campo>
          <div className="mt-6 grid gap-2">
            <Botao type="submit">Salvar</Botao>
            {categoria && (
              <Botao variante="textoPerigo" onClick={() => pedirExclusao(descreverUso(categoria) !== '')}>
                Excluir categoria
              </Botao>
            )}
          </div>
        </form>
      </Folha>

      {categoria && excluindo && (
        <ConfirmacaoDeExclusao
          categoria={categoria}
          outras={outras}
          aoExcluir={() => folha.current?.close()}
          aoFechar={() => setExcluindo(false)}
        />
      )}
    </>
  )
}

interface PropsDaExclusao extends Required<Pick<Props, 'categoria' | 'outras' | 'aoFechar'>> {
  aoExcluir: () => void
}

function ConfirmacaoDeExclusao({ categoria, outras, aoExcluir, aoFechar }: PropsDaExclusao) {
  const confirmacao = useRef<HTMLDialogElement>(null)
  const campoDestino = useRef<HTMLSelectElement>(null)
  const [destinoId, setDestinoId] = useState<number>()
  const [erro, setErro] = useState<string | null>(null)
  const uso = descreverUso(categoria)

  async function excluir() {
    const novoErro = await excluirCategoria(categoria.id, destinoId)
    if (novoErro) {
      setErro(novoErro)
      campoDestino.current?.focus()
      return
    }
    confirmacao.current?.close()
    aoExcluir()
  }

  return (
    <Confirmacao
      ref={confirmacao}
      titulo={uso ? 'Quem assume a culpa?' : 'Riscar da lista?'}
      texto={
        uso
          ? `${categoria.nome} tem ${uso}. Escolha a categoria que fica com tudo. Não dá para desfazer.`
          : `${categoria.nome} não está em uso e será excluída. Não dá para desfazer.`
      }
      acao="Excluir"
      aoConfirmar={excluir}
      aoFechar={aoFechar}
    >
      {uso && (
        <Campo rotulo="Passar para" erro={erro}>
          {(controle) => (
            <Select
              {...controle}
              ref={campoDestino}
              convite="Escolha a categoria"
              value={destinoId ?? ''}
              onChange={(evento) => {
                setDestinoId(Number(evento.target.value))
                setErro(null)
              }}
            >
              {outras.map(({ id, nome }) => (
                <option key={id} value={id}>
                  {nome}
                </option>
              ))}
            </Select>
          )}
        </Campo>
      )}
    </Confirmacao>
  )
}
