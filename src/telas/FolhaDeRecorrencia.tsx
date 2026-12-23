import { useRef, useState, type SubmitEvent } from 'react'
import { flushSync } from 'react-dom'
import { Botao } from '../componentes/Botao'
import { Campo } from '../componentes/Campo'
import { CampoDeValor } from '../componentes/CampoDeValor'
import { Confirmacao } from '../componentes/Confirmacao'
import { Folha } from '../componentes/Folha'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Select } from '../componentes/Select'
import { SeletorDeTipo } from '../componentes/SeletorDeTipo'
import { db, type Categoria, type Recorrencia } from '../db'
import { formatarReais } from '../dinheiro'
import type { ErrosDoLancamento } from '../lancamentos'
import { avisoDeMesCurto, salvarRecorrencia } from '../recorrencias'

const DIAS = Array.from({ length: 31 }, (_, indice) => indice + 1)

interface Props {
  recorrencia: Recorrencia
  categorias: Categoria[]
  aoFechar: () => void
}

export function FolhaDeRecorrencia({ recorrencia, categorias, aoFechar }: Props) {
  const folha = useRef<HTMLDialogElement>(null)
  const [rascunho, setRascunho] = useState(recorrencia)
  const [erros, setErros] = useState<ErrosDoLancamento>({})
  const [falha, setFalha] = useState<string | null>(null)
  const [excluindo, setExcluindo] = useState(false)

  function mudar<Nome extends keyof Recorrencia>(nome: Nome, valor: Recorrencia[Nome]) {
    setRascunho({ ...rascunho, [nome]: valor })
    setErros({ ...erros, [nome]: undefined })
  }

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    setFalha(null)

    try {
      const novosErros = await salvarRecorrencia(rascunho)
      if (!novosErros) return folha.current?.close()

      flushSync(() => setErros(novosErros))
      folha.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
    } catch {
      setFalha('O aparelho não deixou gravar. O que você digitou continua aqui: tente de novo.')
    }
  }

  return (
    <>
      <Folha ref={folha} titulo="Editar recorrência" aoFechar={aoFechar}>
        <form noValidate onSubmit={salvar} className="grid gap-4">
          <SeletorDeTipo valor={rascunho.tipo} aoMudar={(tipo) => mudar('tipo', tipo)} />
          <CampoDeValor
            rotulo="Valor"
            erro={erros.valor}
            valor={rascunho.valor}
            aoMudar={(valor) => mudar('valor', valor)}
          />
          <Campo rotulo="Categoria" erro={erros.categoriaId}>
            {(controle) => (
              <Select
                {...controle}
                convite="Quem levou?"
                value={rascunho.categoriaId}
                onChange={(evento) => mudar('categoriaId', Number(evento.target.value))}
              >
                {categorias.map(({ id, nome }) => (
                  <option key={id} value={id}>
                    {nome}
                  </option>
                ))}
              </Select>
            )}
          </Campo>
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
          <p aria-live="polite" className="text-rotulo text-pretty text-apoio">
            Vale só para os próximos. O que já foi lançado fica como está. {avisoDeMesCurto(rascunho.diaDoMes)}
          </p>
          <div className="mt-2 grid gap-2">
            {falha && <MensagemDeErro>{falha}</MensagemDeErro>}
            <Botao type="submit">Salvar</Botao>
            <Botao variante="textoPerigo" onClick={() => setExcluindo(true)}>
              Excluir recorrência
            </Botao>
          </div>
        </form>
      </Folha>

      {excluindo && (
        <ConfirmacaoDeExclusao
          recorrencia={recorrencia}
          categorias={categorias}
          aoExcluir={() => folha.current?.close()}
          aoFalhar={() => setFalha('O aparelho não deixou excluir. A recorrência continua aqui: tente de novo.')}
          aoFechar={() => setExcluindo(false)}
        />
      )}
    </>
  )
}

interface PropsDaExclusao extends Props {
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
