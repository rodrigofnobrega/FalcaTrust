import { lazy, Suspense, useCallback, useId, useState } from 'react'
import { BOTAO_DE_ICONE } from '../componentes/Botao'
import { Cabecalho } from '../componentes/Cabecalho'
import { Calendario } from '../componentes/Calendario'
import { EstadoVazio } from '../componentes/EstadoVazio'
import { Icone } from '../componentes/Icone'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Segmentado } from '../componentes/Segmentado'
import { TotaisDoPeriodo } from '../componentes/TotaisDoPeriodo'
import { hoje } from '../datas'
import { andarPeriodo, listarLancamentosDoPeriodo, nomeDoPeriodo, periodoDe, totaisDe, type Recorte } from '../periodo'
import { useConsulta } from '../useConsulta'
import { BotaoLancar } from './BotaoLancar'
import { SaldoDaConta } from './SaldoDaConta'

// Sem o `catch`, o pedaço que não chega (sem rede, ou versão nova publicada) derrubaria o app inteiro.
const Graficos = lazy(() => import('../componentes/Graficos').catch(() => ({ default: GraficosIndisponiveis })))

const RECORTES: { valor: Recorte; texto: string }[] = [
  { valor: 'dia', texto: 'Dia' },
  { valor: 'semana', texto: 'Semana' },
  { valor: 'mes', texto: 'Mês' },
  { valor: 'ano', texto: 'Ano' },
]

function GraficosIndisponiveis() {
  return (
    <div className="mt-8">
      <MensagemDeErro>Os gráficos fugiram antes de chegar. Recarregue a página para ir atrás deles.</MensagemDeErro>
    </div>
  )
}

export function Resumo({ dataDeHoje }: { dataDeHoje: string }) {
  const idDoSeletor = useId()
  const [recorte, setRecorte] = useState<Recorte>('mes')
  /** Qualquer data dentro do período mostrado. */
  const [data, setData] = useState(hoje)
  const { inicio, fim } = periodoDe(recorte, data)
  const consulta = useCallback(
    async () => ({ inicio, fim, lancamentos: await listarLancamentosDoPeriodo({ inicio, fim }) }),
    [inicio, fim],
  )
  const resultado = useConsulta(consulta)
  // Até a consulta nova responder, o resultado ainda é o do período anterior.
  const doPeriodo = resultado?.inicio === inicio && resultado.fim === fim
  const lancamentos = doPeriodo ? resultado.lancamentos : undefined

  function trocarRecorte(novo: Recorte) {
    setRecorte(novo)
    setData(hoje())
  }

  return (
    <>
      <Cabecalho titulo="Resumo" oculto />
      <SaldoDaConta dataDeHoje={dataDeHoje} />

      <div className="-mx-3 mt-4 mb-1.5 flex items-center justify-between">
        <button
          type="button"
          aria-label="Período anterior"
          onClick={() => setData(andarPeriodo(recorte, data, -1))}
          className={BOTAO_DE_ICONE}
        >
          <Icone nome="esquerda" />
        </button>
        <div className="group">
          <button
            type="button"
            popoverTarget={idDoSeletor}
            aria-haspopup="dialog"
            className="flex min-h-11 items-center gap-1 rounded-base px-3 font-semibold transition-colors duration-(--tempo-toque) ease-troca hover:bg-superficie"
          >
            <span className="sr-only">Escolher período: </span>
            <span aria-live="polite">{nomeDoPeriodo(recorte, data)}</span>
            <Icone
              nome="abaixo"
              tamanho={18}
              className="text-apoio transition-transform duration-(--tempo-estado) ease-entrada group-has-[:popover-open]:rotate-180 motion-reduce:transition-none"
            />
          </button>
          <Calendario id={idDoSeletor} recorte={recorte} valor={data} aoEscolher={setData} />
        </div>
        <button
          type="button"
          aria-label="Próximo período"
          onClick={() => setData(andarPeriodo(recorte, data, 1))}
          className={BOTAO_DE_ICONE}
        >
          <Icone nome="direita" />
        </button>
      </div>
      <Segmentado rotulo="Período" opcoes={RECORTES} valor={recorte} aoMudar={trocarRecorte} />

      {/* Invisível durante a espera, para guardar o lugar sem mostrar número nenhum. */}
      <div className={lancamentos ? undefined : 'invisible'}>
        <TotaisDoPeriodo {...totaisDe(lancamentos ?? [])} />
      </div>
      {lancamentos?.length === 0 && (
        <EstadoVazio
          icone="resumo"
          titulo="Nenhuma falcatrua por aqui"
          texto="Ou você foi santo neste período, ou falta lançar alguma coisa."
        />
      )}
      {lancamentos && lancamentos.length > 0 && (
        <Suspense>
          <Graficos recorte={recorte} periodo={{ inicio, fim }} lancamentos={lancamentos} />
        </Suspense>
      )}

      <BotaoLancar />
    </>
  )
}
