import { useRef, useState, type SubmitEvent } from 'react'
import * as z from 'zod/mini'
import { descreverUso, erroDaExclusao, excluirCategoria, salvarCategoria, type CategoriaComUso } from '../categorias'
import { AvisoDeRascunho } from '../componentes/AvisoDeRascunho'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { Confirmacao } from '../componentes/Confirmacao'
import { Folha } from '../componentes/Folha'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Presenca } from '../componentes/Presenca'
import { SeletorDeTipo } from '../componentes/SeletorDeTipo'
import { Select } from '../componentes/Select'
import type { Categoria, Tipo } from '../db'
import { useRascunho, type CamposDoRascunho } from '../rascunhos'

const CAMPOS: CamposDoRascunho<Omit<Categoria, 'id'>> = {
  tipo: z.enum(['entrada', 'saida']),
  nome: z.string(),
}

interface Props {
  /** Ausente ao criar uma nova. */
  categoria?: CategoriaComUso
  /** Dispensa a pergunta, quando o formulário que pediu a nova já sabe o tipo. */
  tipoDaNova?: Tipo
  /** As que podem receber os registros desta, todas do mesmo tipo. */
  outras: Categoria[]
  aoSalvar?: (salva: Categoria) => void
  aoFechar: () => void
}

export function FolhaDeCategoria({ categoria, tipoDaNova, outras, aoSalvar, aoFechar }: Props) {
  const folha = useRef<HTMLDialogElement>(null)
  const campoNome = useRef<HTMLInputElement>(null)
  const gravando = useRef(false)
  const uso = categoria && descreverUso(categoria)
  // Em uso, ou pedida por um formulário, o tipo não é o que ficou no rascunho.
  const tipoFixo = uso ? categoria.tipo : tipoDaNova
  const { valores, definir, recuperado, descartar, apagar } = useRascunho(
    `categoria-${categoria?.id ?? 'nova'}`,
    CAMPOS,
    (): Omit<Categoria, 'id'> => ({ tipo: categoria?.tipo ?? 'saida', nome: categoria?.nome ?? '' }),
    (escolha) => ({ ...escolha, tipo: tipoFixo ?? escolha.tipo }),
  )
  const { tipo, nome } = valores
  const [erro, setErro] = useState<string | null>(null)
  const [falha, setFalha] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState(false)

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    // Um toque duplo tentaria criar de novo e acusaria o nome repetido.
    if (gravando.current || !folha.current?.open) return
    gravando.current = true
    setFalha(null)

    try {
      const resultado = await salvarCategoria({ tipo, nome }, categoria?.id)
      if (typeof resultado === 'string') {
        setErro(resultado)
        campoNome.current?.focus()
        return
      }
      apagar()
      aoSalvar?.({ id: resultado, tipo, nome: nome.trim() })
      folha.current?.close()
    } catch {
      setFalha('O aparelho não deixou gravar. O que você digitou continua aqui: tente de novo.')
    } finally {
      gravando.current = false
    }
  }

  function pedirExclusao() {
    // Sem outra categoria não há destino para escolher, então nem abre a confirmação.
    if (outras.length === 0 && uso) return setErro(erroDaExclusao(true, outras))
    setExcluindo(true)
  }

  function mudarTipo(novo: Tipo) {
    definir({ ...valores, tipo: novo })
    // O nome repetido em um tipo pode estar livre no outro.
    setErro(null)
  }

  function descartarRascunho() {
    descartar()
    setErro(null)
    setFalha(null)
  }

  return (
    <>
      <Folha ref={folha} titulo={categoria ? 'Editar categoria' : 'Nova categoria'} aoFechar={aoFechar}>
        <form noValidate onSubmit={salvar} className="flex flex-col gap-4">
          <Presenca className="abre -mb-4 *:*:mb-4">
            {recuperado && <AvisoDeRascunho aoDescartar={descartarRascunho} />}
          </Presenca>
          {!uso && !tipoDaNova && <SeletorDeTipo valor={tipo} aoMudar={mudarTipo} />}
          <Campo rotulo="Nome" erro={erro}>
            {(controle) => (
              <input
                {...controle}
                ref={campoNome}
                data-foco
                value={nome}
                onChange={(evento) => definir({ ...valores, nome: evento.target.value })}
                maxLength={30}
                autoComplete="off"
                placeholder="Ex.: Boletos misteriosos"
              />
            )}
          </Campo>
          {uso && (
            <p className="text-rotulo text-pretty text-apoio">
              É de {tipo === 'entrada' ? 'entrada' : 'saída'} e tem {uso}. Só muda de tipo quem não está em uso.
            </p>
          )}
          <div className="mt-2 flex flex-col gap-2">
            <Presenca className="abre -mb-2 *:*:mb-2">{falha && <MensagemDeErro>{falha}</MensagemDeErro>}</Presenca>
            <Botao type="submit">Salvar</Botao>
            {categoria && (
              <Botao variante="textoPerigo" onClick={pedirExclusao}>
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
          aoExcluir={() => {
            apagar()
            folha.current?.close()
          }}
          aoFalhar={() => setFalha('O aparelho não deixou excluir. A categoria continua aqui: tente de novo.')}
          aoFechar={() => setExcluindo(false)}
        />
      )}
    </>
  )
}

interface PropsDaExclusao extends Required<Pick<Props, 'categoria' | 'outras' | 'aoFechar'>> {
  aoExcluir: () => void
  aoFalhar: () => void
}

function ConfirmacaoDeExclusao({ categoria, outras, aoExcluir, aoFalhar, aoFechar }: PropsDaExclusao) {
  const confirmacao = useRef<HTMLDialogElement>(null)
  const campoDestino = useRef<HTMLSelectElement>(null)
  const [destinoId, setDestinoId] = useState<number>()
  const [erro, setErro] = useState<string | null>(null)
  const uso = descreverUso(categoria)

  async function excluir() {
    try {
      const novoErro = await excluirCategoria(categoria, destinoId)
      if (novoErro) {
        setErro(novoErro)
        campoDestino.current?.focus()
        return
      }
      aoExcluir()
    } catch {
      aoFalhar()
    }
    confirmacao.current?.close()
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
