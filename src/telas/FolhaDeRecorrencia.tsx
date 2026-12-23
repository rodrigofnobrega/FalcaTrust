import { getDate, parseISO } from 'date-fns'
import { useRef, useState, type SubmitEvent } from 'react'
import { flushSync } from 'react-dom'
import * as z from 'zod/mini'
import { trocarTipo } from '../categorias'
import { AvisoDeRascunho } from '../componentes/AvisoDeRascunho'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { CampoDeValor } from '../componentes/CampoDeValor'
import { Confirmacao } from '../componentes/Confirmacao'
import { Folha } from '../componentes/Folha'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Presenca } from '../componentes/Presenca'
import { Select } from '../componentes/Select'
import { SeletorDeTipo } from '../componentes/SeletorDeTipo'
import { descreverData, hoje } from '../datas'
import { db, type Categoria, type Recorrencia, type Tipo } from '../db'
import { formatarReais } from '../dinheiro'
import type { ErrosDoLancamento } from '../lancamentos'
import { useRascunho, type CamposDoRascunho } from '../rascunhos'
import { avisoDeMesCurto, primeiroLancamento, salvarRecorrencia, type RecorrenciaEmEdicao } from '../recorrencias'
import { useCampoDeCategoria } from './useCampoDeCategoria'

const DIAS = Array.from({ length: 31 }, (_, indice) => indice + 1)

const CAMPOS: CamposDoRascunho<RecorrenciaEmEdicao> = {
  tipo: z.enum(['entrada', 'saida']),
  valor: z.int().check(z.nonnegative()),
  categoriaId: z.nullable(z.int()),
  diaDoMes: z.int().check(z.gte(1), z.lte(31)),
  descricao: z.string(),
}

interface Props {
  /** Ausente ao criar uma nova. */
  recorrencia?: Recorrencia
  categorias: Categoria[]
  aoFechar: () => void
}

export function FolhaDeRecorrencia({ recorrencia, categorias, aoFechar }: Props) {
  const folha = useRef<HTMLDialogElement>(null)
  const gravando = useRef(false)
  const {
    valores: rascunho,
    definir,
    recuperado,
    descartar,
    apagar,
  } = useRascunho(
    `recorrencia-${recorrencia?.id ?? 'nova'}`,
    CAMPOS,
    () => recorrencia ?? novaRecorrencia(hoje()),
    (escolha) => trocarTipo(escolha, escolha.tipo, categorias),
  )
  const [erros, setErros] = useState<ErrosDoLancamento>({})
  const [falha, setFalha] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState(false)
  const mesCurto = avisoDeMesCurto(rascunho.diaDoMes)

  function mudar<Nome extends keyof RecorrenciaEmEdicao>(nome: Nome, valor: RecorrenciaEmEdicao[Nome]) {
    definir({ ...rascunho, [nome]: valor })
    setErros({ ...erros, [nome]: undefined })
  }

  function mudarTipo(tipo: Tipo) {
    definir(trocarTipo(rascunho, tipo, categorias))
    setErros({ ...erros, categoriaId: undefined })
  }

  const categoria = useCampoDeCategoria({
    categorias,
    tipo: rascunho.tipo,
    valor: rascunho.categoriaId,
    erro: erros.categoriaId,
    aoMudar: (id) => mudar('categoriaId', id),
  })

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    // Um toque duplo criaria duas, inclusive durante a animação de saída.
    if (gravando.current || !folha.current?.open) return
    gravando.current = true
    setFalha(null)

    try {
      const novosErros = await salvarRecorrencia(rascunho)
      if (!novosErros) {
        apagar()
        return folha.current.close()
      }

      flushSync(() => setErros(novosErros))
      folha.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
    } catch {
      setFalha('O aparelho não deixou gravar. O que você digitou continua aqui: tente de novo.')
    } finally {
      gravando.current = false
    }
  }

  function descartarRascunho() {
    descartar()
    setErros({})
    setFalha(null)
  }

  return (
    <>
      <Folha ref={folha} titulo={recorrencia ? 'Editar recorrência' : 'Nova recorrência'} aoFechar={aoFechar}>
        <form noValidate onSubmit={salvar} className="flex flex-col gap-4">
          <Presenca className="abre -mb-4 *:*:mb-4">
            {recuperado && <AvisoDeRascunho aoDescartar={descartarRascunho} />}
          </Presenca>
          <SeletorDeTipo valor={rascunho.tipo} aoMudar={mudarTipo} />
          <CampoDeValor
            rotulo="Valor"
            erro={erros.valor}
            valor={rascunho.valor}
            aoMudar={(valor) => mudar('valor', valor)}
          />
          {categoria.campo}
          <Campo rotulo="Dia do mês">
            {(controle) => (
              <Select
                {...controle}
                convite="Escolha o dia"
                value={rascunho.diaDoMes}
                onChange={(evento) => mudar('diaDoMes', Number(evento.target.value))}
              >
                {DIAS.map((dia) => (
                  <option key={dia} value={dia}>
                    Dia {dia}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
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
          <div aria-live="polite" className="text-rotulo text-pretty text-apoio">
            <p>
              {recorrencia
                ? 'Vale só para os próximos. O que já foi lançado fica como está.'
                : `Primeiro lançamento: ${descreverData(primeiroLancamento(rascunho.diaDoMes, hoje()))}.`}
            </p>
            <Presenca className="abre">{mesCurto && <p>{mesCurto}</p>}</Presenca>
          </div>
          <div className="mt-2 flex flex-col gap-2">
            <Presenca className="abre -mb-2 *:*:mb-2">{falha && <MensagemDeErro>{falha}</MensagemDeErro>}</Presenca>
            <Botao type="submit">Salvar</Botao>
            {recorrencia && (
              <Botao variante="textoPerigo" onClick={() => setExcluindo(true)}>
                Excluir recorrência
              </Botao>
            )}
          </div>
        </form>
      </Folha>

      {categoria.folha}
      {recorrencia && excluindo && (
        <ConfirmacaoDeExclusao
          recorrencia={recorrencia}
          categorias={categorias}
          aoExcluir={() => {
            apagar()
            folha.current?.close()
          }}
          aoFalhar={() => setFalha('O aparelho não deixou excluir. A recorrência continua aqui: tente de novo.')}
          aoFechar={() => setExcluindo(false)}
        />
      )}
    </>
  )
}

function novaRecorrencia(dataDeHoje: string): RecorrenciaEmEdicao {
  return { tipo: 'saida', valor: 0, diaDoMes: getDate(parseISO(dataDeHoje)) }
}

interface PropsDaExclusao extends Required<Props> {
  aoExcluir: () => void
  aoFalhar: () => void
}

function ConfirmacaoDeExclusao({ recorrencia, categorias, aoExcluir, aoFalhar, aoFechar }: PropsDaExclusao) {
  const confirmacao = useRef<HTMLDialogElement>(null)
  const nome = recorrencia.descricao ?? categorias.find(({ id }) => id === recorrencia.categoriaId)?.nome

  async function excluir() {
    try {
      await db.recorrencias.delete(recorrencia.id)
      aoExcluir()
    } catch {
      aoFalhar()
    }
    confirmacao.current?.close()
  }

  return (
    <Confirmacao
      ref={confirmacao}
      titulo="Encerrar o esquema?"
      texto={`${nome}, de ${formatarReais(recorrencia.valor)}, não será mais lançado todo mês. O que já foi lançado continua no Histórico.`}
      acao="Excluir"
      aoConfirmar={excluir}
      aoFechar={aoFechar}
    />
  )
}
