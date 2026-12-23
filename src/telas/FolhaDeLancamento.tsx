import { getDate, parseISO } from 'date-fns'
import { useRef, useState, type SubmitEvent } from 'react'
import { flushSync } from 'react-dom'
import * as z from 'zod/mini'
import { trocarTipo } from '../categorias'
import { Aviso } from '../componentes/Aviso'
import { AvisoDeRascunho } from '../componentes/AvisoDeRascunho'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { CampoDeData } from '../componentes/CampoDeData'
import { CampoDeValor } from '../componentes/CampoDeValor'
import { Confirmacao } from '../componentes/Confirmacao'
import { Folha } from '../componentes/Folha'
import { Interruptor } from '../componentes/Interruptor'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Presenca } from '../componentes/Presenca'
import { SeletorDeTipo } from '../componentes/SeletorDeTipo'
import { hoje } from '../datas'
import { db, type Categoria, type Lancamento, type Tipo } from '../db'
import { formatarReais } from '../dinheiro'
import { rascunhoEm, salvarLancamento, type ErrosDoLancamento, type Rascunho } from '../lancamentos'
import { useRascunho, type CamposDoRascunho } from '../rascunhos'
import { avisoDeMesCurto, salvarLancamentoRecorrente } from '../recorrencias'
import { useCampoDeCategoria } from './useCampoDeCategoria'

type Preenchido = Rascunho & { repetir: boolean }

const CAMPOS: CamposDoRascunho<Preenchido> = {
  tipo: z.enum(['entrada', 'saida']),
  valor: z.int().check(z.nonnegative()),
  categoriaId: z.nullable(z.int()),
  data: z.iso.date(),
  descricao: z.string(),
  repetir: z.boolean(),
}

interface Props {
  /** Ausente ao criar um novo. */
  lancamento?: Lancamento
  categorias: Categoria[]
  aoFechar: () => void
}

export function FolhaDeLancamento({ lancamento, categorias, aoFechar }: Props) {
  const folha = useRef<HTMLDialogElement>(null)
  const campoValor = useRef<HTMLInputElement>(null)
  const gravando = useRef(false)
  const { valores, definir, recomecar, recuperado, descartar, apagar } = useRascunho(
    `lancamento-${lancamento?.id ?? 'novo'}`,
    CAMPOS,
    (): Preenchido => ({ ...(lancamento ?? rascunhoEm(hoje())), repetir: false }),
    (escolha) => trocarTipo(escolha, escolha.tipo, categorias),
  )
  const { repetir, ...rascunho } = valores
  const [erros, setErros] = useState<ErrosDoLancamento>({})
  const [falha, setFalha] = useState<string | null>(null)
  const [aviso, setAviso] = useState<{ vez: number; texto?: string }>({ vez: 0 })
  const [excluindo, setExcluindo] = useState(false)

  function mudar<Nome extends keyof Rascunho>(nome: Nome, valor: Rascunho[Nome]) {
    definir({ ...valores, [nome]: valor })
    setErros({ ...erros, [nome]: undefined })
  }

  function mudarTipo(tipo: Tipo) {
    definir(trocarTipo(valores, tipo, categorias))
    setErros({ ...erros, categoriaId: undefined })
  }

  const categoria = useCampoDeCategoria({
    categorias,
    tipo: rascunho.tipo,
    valor: rascunho.categoriaId,
    erro: erros.categoriaId,
    aoMudar: (id) => mudar('categoriaId', id),
  })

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
    void salvar(() => {
      apagar()
      folha.current?.close()
    })
  }

  function lancarOutro() {
    setAviso({ vez: aviso.vez + 1, texto: mensagemDeSalvo(rascunho.tipo, repetir) })
    recomecar({ ...rascunhoEm(rascunho.data), repetir: false })
    folha.current?.scrollTo(0, 0)
    campoValor.current?.focus()
  }

  function descartarRascunho() {
    descartar()
    setErros({})
    setFalha(null)
  }

  return (
    <>
      <Folha ref={folha} titulo={lancamento ? 'Editar lançamento' : 'Novo lançamento'} aoFechar={aoFechar}>
        <form noValidate onSubmit={salvarEFechar} className="flex flex-col gap-4">
          <Presenca className="abre -mb-4 *:*:mb-4">
            {recuperado && <AvisoDeRascunho aoDescartar={descartarRascunho} />}
          </Presenca>
          <SeletorDeTipo valor={rascunho.tipo} aoMudar={mudarTipo} />
          <CampoDeValor
            ref={campoValor}
            rotulo="Valor"
            erro={erros.valor}
            valor={rascunho.valor}
            aoMudar={(valor) => mudar('valor', valor)}
          />
          {categoria.campo}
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
              aoMudar={(ligado) => definir({ ...valores, repetir: ligado })}
            />
          )}
          <div className="mt-2 flex flex-col gap-2">
            <Presenca className="abre -mb-2 *:*:mb-2">{falha && <MensagemDeErro>{falha}</MensagemDeErro>}</Presenca>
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

      {categoria.folha}
      {lancamento && excluindo && (
        <ConfirmacaoDeExclusao
          lancamento={lancamento}
          categorias={categorias}
          aoExcluir={() => {
            apagar()
            folha.current?.close()
          }}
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
