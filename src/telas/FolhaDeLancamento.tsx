import { getDate, parseISO } from 'date-fns'
import { useRef, useState, type SubmitEvent } from 'react'
import { flushSync } from 'react-dom'
import { Aviso } from '../componentes/Aviso'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { CampoDeData } from '../componentes/CampoDeData'
import { CampoDeValor } from '../componentes/CampoDeValor'
import { Confirmacao } from '../componentes/Confirmacao'
import { Folha } from '../componentes/Folha'
import { Icone } from '../componentes/Icone'
import { Interruptor } from '../componentes/Interruptor'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Select } from '../componentes/Select'
import { SeletorDeTipo } from '../componentes/SeletorDeTipo'
import { hoje } from '../datas'
import { db, type Categoria, type Lancamento, type Tipo } from '../db'
import { formatarReais } from '../dinheiro'
import { rascunhoEm, salvarLancamento, type ErrosDoLancamento, type Rascunho } from '../lancamentos'
import { avisoDeMesCurto, salvarLancamentoRecorrente } from '../recorrencias'
import { FolhaDeCategoria } from './FolhaDeCategoria'

interface Props {
  /** Ausente ao criar um novo. */
  lancamento?: Lancamento
  categorias: Categoria[]
  aoFechar: () => void
}

export function FolhaDeLancamento({ lancamento, categorias, aoFechar }: Props) {
  const folha = useRef<HTMLDialogElement>(null)
  const campoValor = useRef<HTMLInputElement>(null)
  const campoCategoria = useRef<HTMLSelectElement>(null)
  const gravando = useRef(false)
  const [rascunho, setRascunho] = useState<Rascunho>(() => lancamento ?? rascunhoEm(hoje()))
  const [repetir, setRepetir] = useState(false)
  const [erros, setErros] = useState<ErrosDoLancamento>({})
  const [falha, setFalha] = useState<string | null>(null)
  const [aviso, setAviso] = useState<{ vez: number; texto?: string }>({ vez: 0 })
  const [criandoCategoria, setCriandoCategoria] = useState(false)
  const [excluindo, setExcluindo] = useState(false)

  function mudar<Nome extends keyof Rascunho>(nome: Nome, valor: Rascunho[Nome]) {
    setRascunho({ ...rascunho, [nome]: valor })
    setErros({ ...erros, [nome]: undefined })
  }

  async function salvar(aoGravar: () => void) {
    // Um toque duplo gravaria duas vezes, inclusive durante a animação de saída.
    if (gravando.current || !folha.current?.open) return
    gravando.current = true
    setFalha(null)

    try {
      const novosErros = await (repetir
        ? salvarLancamentoRecorrente(rascunho)
        : salvarLancamento(rascunho, lancamento?.id))
      if (novosErros) mostrarErros(novosErros)
      else aoGravar()
    } catch {
      setFalha('O aparelho não deixou gravar. O que você digitou continua aqui: tente de novo.')
    } finally {
      gravando.current = false
    }
  }

  function mostrarErros(novosErros: ErrosDoLancamento) {
    flushSync(() => setErros(novosErros))
    folha.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }

  function salvarEFechar(evento: SubmitEvent) {
    evento.preventDefault()
    void salvar(() => folha.current?.close())
  }

  function lancarOutro() {
    setAviso({ vez: aviso.vez + 1, texto: mensagemDeSalvo(rascunho.tipo, repetir) })
    setRascunho(rascunhoEm(rascunho.data))
    setRepetir(false)
    folha.current?.scrollTo(0, 0)
    campoValor.current?.focus()
  }

  return (
    <>
      <Folha ref={folha} titulo={lancamento ? 'Editar lançamento' : 'Novo lançamento'} aoFechar={aoFechar}>
        <form noValidate onSubmit={salvarEFechar} className="grid gap-4">
          <SeletorDeTipo valor={rascunho.tipo} aoMudar={(tipo) => mudar('tipo', tipo)} />
          <CampoDeValor
            ref={campoValor}
            rotulo="Valor"
            erro={erros.valor}
            valor={rascunho.valor}
            aoMudar={(valor) => mudar('valor', valor)}
          />
          <Campo rotulo="Categoria" erro={erros.categoriaId}>
            {(controle) =>
              categorias.length > 0 ? (
                <Select
                  {...controle}
                  ref={campoCategoria}
                  convite="Quem levou?"
                  value={rascunho.categoriaId ?? ''}
                  onChange={(evento) => mudar('categoriaId', Number(evento.target.value))}
                >
                  {categorias.map(({ id, nome }) => (
                    <option key={id} value={id}>
                      {nome}
                    </option>
                  ))}
                </Select>
              ) : (
                <button
                  {...controle}
                  type="button"
                  aria-label="Categoria: criar a primeira"
                  onClick={() => setCriandoCategoria(true)}
                  className={`flex items-center justify-between gap-2 text-left font-semibold text-ativo ${controle.className}`}
                >
                  Criar a primeira
                  <Icone nome="mais" tamanho={20} />
                </button>
              )
            }
          </Campo>
          <CampoDeData
            rotulo="Data"
            erro={erros.data}
            valor={rascunho.data}
            aoMudar={(data) => mudar('data', data)}
          />
          <Campo rotulo="Descrição (opcional)">
            {(controle) => (
              <input
                {...controle}
                value={rascunho.descricao ?? ''}
                onChange={(evento) => mudar('descricao', evento.target.value)}
                maxLength={60}
                autoComplete="off"
                placeholder="Ex.: só um lanchinho"
              />
            )}
          </Campo>
          {!lancamento && (
            <Interruptor
              rotulo="Repetir todo mês"
              dica={repetir ? descreverRepeticao(rascunho.data) : ''}
              ligado={repetir}
              aoMudar={setRepetir}
            />
          )}
          <div className="mt-2 grid gap-2">
            {falha && <MensagemDeErro>{falha}</MensagemDeErro>}
            <Botao type="submit">Salvar</Botao>
            {lancamento ? (
              <Botao variante="textoPerigo" onClick={() => setExcluindo(true)}>
                Excluir lançamento
              </Botao>
            ) : (
              <Botao variante="secundario" onClick={() => salvar(lancarOutro)}>
                Salvar e lançar outro
              </Botao>
            )}
          </div>
        </form>
        <Aviso {...aviso} />
      </Folha>

      {criandoCategoria && (
        <FolhaDeCategoria
          outras={categorias}
          aoFechar={() => {
            setCriandoCategoria(false)
            campoCategoria.current?.focus()
          }}
        />
      )}
      {lancamento && excluindo && (
        <ConfirmacaoDeExclusao
          lancamento={lancamento}
          categorias={categorias}
          aoExcluir={() => folha.current?.close()}
          aoFalhar={() => setFalha('O aparelho não deixou excluir. O lançamento continua aqui: tente de novo.')}
          aoFechar={() => setExcluindo(false)}
        />
      )}
    </>
  )
}

function mensagemDeSalvo(tipo: Tipo, repetir: boolean): string {
  if (repetir) return 'Falcatrua registrada. Mês que vem tem mais.'
  return tipo === 'entrada' ? 'Dinheiro na conta. Por enquanto.' : 'Falcatrua registrada.'
}

function descreverRepeticao(data: string): string {
  const dia = getDate(parseISO(data))
  return `Todo dia ${dia}, até você mandar parar em Ajustes. ${avisoDeMesCurto(dia)}`
}

interface PropsDaExclusao extends Required<Props> {
  aoExcluir: () => void
  aoFalhar: () => void
}

function ConfirmacaoDeExclusao({ lancamento, categorias, aoExcluir, aoFalhar, aoFechar }: PropsDaExclusao) {
  const confirmacao = useRef<HTMLDialogElement>(null)
  const nome = lancamento.descricao ?? categorias.find(({ id }) => id === lancamento.categoriaId)?.nome
  const tipo = lancamento.tipo === 'entrada' ? 'entrada' : 'saída'

  async function excluir() {
    try {
      await db.lancamentos.delete(lancamento.id)
      aoExcluir()
    } catch {
      aoFalhar()
    }
    confirmacao.current?.close()
  }

  return (
    <Confirmacao
      ref={confirmacao}
      titulo="Apagar as provas?"
      texto={`${nome}, ${tipo} de ${formatarReais(lancamento.valor)}, será excluído. Não dá para desfazer.`}
      acao="Excluir"
      aoConfirmar={excluir}
      aoFechar={aoFechar}
    />
  )
}
