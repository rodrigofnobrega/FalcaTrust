import { isSameDay, isSameMonth, isSameWeek, isSameYear, parseISO } from 'date-fns'
import { useRef, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import { anosDaPagina, mesesDoAno, moverFoco, semanasDoMes, virarPagina, type Nivel } from '../calendario'
import { paraIso } from '../datas'
import type { Recorte } from '../periodo'
import { BOTAO_DE_ICONE } from './Botao'
import { Icone } from './Icone'
import { Presenca } from './Presenca'

const DIAS_DA_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

const mesEAno = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
const nomeDoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long' })
const diaEMes = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })
const diaPorExtenso = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

const NIVEIS = {
  dias: {
    titulo: (foco: Date) => mesEAno.format(foco),
    subir: { para: 'meses', rotulo: 'escolher o mês' },
    descerPara: null,
    paginas: ['Mês anterior', 'Próximo mês'],
  },
  meses: {
    titulo: (foco: Date) => String(foco.getFullYear()),
    subir: { para: 'anos', rotulo: 'escolher o ano' },
    descerPara: 'dias',
    paginas: ['Ano anterior', 'Próximo ano'],
  },
  anos: {
    titulo: (foco: Date) => {
      const anos = anosDaPagina(foco)
      return `${anos[0].getFullYear()} a ${anos[anos.length - 1].getFullYear()}`
    },
    subir: null,
    descerPara: 'meses',
    paginas: ['Anos anteriores', 'Próximos anos'],
  },
} as const

/** Nível em que a escolha termina. */
const NIVEL_DO_RECORTE: Record<Recorte, Nivel> = { dia: 'dias', semana: 'dias', mes: 'meses', ano: 'anos' }

interface PropsDoPainel {
  /** O que se escolhe: um dia (padrão), uma semana, um mês ou um ano. */
  recorte?: Recorte
  /** AAAA-MM-DD. */
  valor: string
  /** Recebe o dia escolhido, ou um dia do período escolhido, como AAAA-MM-DD. */
  aoEscolher: (data: string) => void
}

interface Props extends PropsDoPainel {
  /** Vai no `popoverTarget` do botão que abre o calendário, ao lado do qual ele aparece. */
  id: string
}

/** Calendário em popover para escolher um dia ou um período. */
export function Calendario({ id, recorte, valor, aoEscolher }: Props) {
  const popover = useRef<HTMLDivElement>(null)
  // Cada abertura monta o painel de novo, para começar na data atual do campo.
  const [abertura, setAbertura] = useState(0)

  return (
    <div
      ref={popover}
      id={id}
      popover="auto"
      role="dialog"
      aria-label="Escolher data"
      onBeforeToggle={({ newState }) => {
        if (newState === 'open') setAbertura(abertura + 1)
      }}
      onToggle={({ newState }) => {
        if (newState === 'open') focarCelula(popover.current)
      }}
      className="w-80 p-[5px] [--fora:scale(0.97)]"
    >
      {abertura > 0 && (
        <Painel
          key={abertura}
          recorte={recorte}
          valor={valor}
          aoEscolher={(data) => {
            popover.current?.hidePopover()
            aoEscolher(data)
          }}
        />
      )}
    </div>
  )
}

function Painel({ recorte = 'dia', valor, aoEscolher }: PropsDoPainel) {
  const painel = useRef<HTMLDivElement>(null)
  const [foco, setFoco] = useState(() => parseISO(valor))
  const [nivel, setNivel] = useState<Nivel>(NIVEL_DO_RECORTE[recorte])
  const { titulo, subir, paginas } = NIVEIS[nivel]
  const descerPara = nivel === NIVEL_DO_RECORTE[recorte] ? null : NIVEIS[nivel].descerPara

  function irPara(novoFoco: Date, novoNivel: Nivel) {
    // A célula que recebe o foco precisa existir antes de ser focada.
    flushSync(() => {
      setFoco(novoFoco)
      setNivel(novoNivel)
    })
    focarCelula(painel.current)
  }

  function escolher(data: Date) {
    if (descerPara) return irPara(data, descerPara)
    aoEscolher(paraIso(data))
  }

  function mover(evento: KeyboardEvent) {
    const novoFoco = moverFoco(foco, nivel, evento.key)
    if (!novoFoco) return
    evento.preventDefault()
    irPara(novoFoco, nivel)
  }

  const grade = { foco, valor: parseISO(valor), aoEscolher: escolher }

  return (
    <div ref={painel}>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={paginas[0]}
          onClick={() => setFoco(virarPagina(foco, nivel, -1))}
          className={BOTAO_DE_ICONE}
        >
          <Icone nome="esquerda" />
        </button>
        <span aria-live="polite" className="font-semibold">
          {subir ? (
            <button
              type="button"
              aria-label={`${titulo(foco)}, ${subir.rotulo}`}
              onClick={() => irPara(foco, subir.para)}
              className="flex min-h-11 items-center gap-1 rounded-base px-3 transition-colors duration-(--tempo-toque) ease-troca hover:bg-superficie"
            >
              {titulo(foco)}
              <Icone nome="abaixo" tamanho={18} className="text-apoio" />
            </button>
          ) : (
            titulo(foco)
          )}
        </span>
        <button
          type="button"
          aria-label={paginas[1]}
          onClick={() => setFoco(virarPagina(foco, nivel, 1))}
          className={BOTAO_DE_ICONE}
        >
          <Icone nome="direita" />
        </button>
      </div>
      {/* Altura de seis semanas, para as setas não saírem do lugar ao trocar de mês. */}
      <div onKeyDown={mover} className="relative h-74">
        <Presenca className="troca h-full *:h-full">
          {nivel === 'dias' && recorte === 'semana' && <GradeDeSemanas {...grade} />}
          {nivel === 'dias' && recorte !== 'semana' && <GradeDeDias {...grade} />}
          {nivel === 'meses' && (
            <GradeDePeriodos
              {...grade}
              datas={mesesDoAno(foco)}
              mesmoPeriodo={isSameMonth}
              nomear={(data) => nomeDoMes.format(data)}
            />
          )}
          {nivel === 'anos' && (
            <GradeDePeriodos
              {...grade}
              datas={anosDaPagina(foco)}
              mesmoPeriodo={isSameYear}
              nomear={(data) => String(data.getFullYear())}
            />
          )}
        </Presenca>
      </div>
    </div>
  )
}

interface PropsDaGrade {
  foco: Date
  valor: Date
  aoEscolher: (data: Date) => void
}

function DiasDaSemana() {
  return (
    <thead>
      <tr>
        {DIAS_DA_SEMANA.map((dia) => (
          <th key={dia} scope="col" abbr={dia} className="h-8 text-[13px] font-medium text-apoio">
            {dia[0].toUpperCase()}
          </th>
        ))}
      </tr>
    </thead>
  )
}

function GradeDeDias({ foco, valor, aoEscolher }: PropsDaGrade) {
  return (
    <table className="w-full table-fixed">
      <DiasDaSemana />
      <tbody>
        {semanasDoMes(foco).map((semana) => (
          <tr key={paraIso(semana[0])}>
            {semana.map((dia) => (
              <td key={paraIso(dia)} className="h-11 p-0">
                {isSameMonth(dia, foco) && (
                  <Celula
                    rotulo={diaPorExtenso.format(dia)}
                    emFoco={isSameDay(dia, foco)}
                    escolhida={isSameDay(dia, valor)}
                    atual={isSameDay(dia, new Date())}
                    aoClicar={() => aoEscolher(dia)}
                  >
                    {dia.getDate()}
                  </Celula>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Cada linha é um botão só, com os dias do mês vizinho que completam a semana. */
function GradeDeSemanas({ foco, valor, aoEscolher }: PropsDaGrade) {
  return (
    <table className="w-full table-fixed">
      <DiasDaSemana />
      <tbody>
        {semanasDoMes(foco).map((semana) => {
          const escolhida = isSameWeek(semana[0], valor)
          return (
            <tr key={paraIso(semana[0])}>
              <td colSpan={7} className="h-11 p-0">
                <button
                  type="button"
                  aria-label={`Semana de ${diaEMes.format(semana[0])} a ${diaEMes.format(semana[6])}`}
                  aria-pressed={escolhida}
                  aria-current={isSameWeek(semana[0], new Date()) ? 'date' : undefined}
                  tabIndex={isSameWeek(semana[0], foco) ? 0 : -1}
                  // Um dia do mês à vista, para o seletor reabrir no mesmo mês.
                  onClick={() => aoEscolher(semana.find((dia) => isSameMonth(dia, foco))!)}
                  className={`grid size-full grid-cols-7 items-center rounded-interno transition-colors duration-(--tempo-toque) ease-troca ${escolhida ? 'bg-primaria font-bold text-white' : 'hover:bg-superficie'}`}
                >
                  {semana.map((dia) => (
                    <span key={paraIso(dia)} className={corDoDiaNaSemana(dia, foco, escolhida)}>
                      {dia.getDate()}
                    </span>
                  ))}
                </button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function corDoDiaNaSemana(dia: Date, foco: Date, escolhida: boolean): string {
  const hoje = isSameDay(dia, new Date()) ? 'underline underline-offset-4' : ''
  if (escolhida) return hoje
  if (hoje) return `${hoje} font-bold text-ativo`
  return isSameMonth(dia, foco) ? '' : 'text-apoio'
}

interface PropsDosPeriodos extends PropsDaGrade {
  datas: Date[]
  mesmoPeriodo: (a: Date, b: Date) => boolean
  nomear: (data: Date) => string
}

function GradeDePeriodos({ foco, valor, aoEscolher, datas, mesmoPeriodo, nomear }: PropsDosPeriodos) {
  return (
    <div className="grid h-full auto-rows-fr grid-cols-3 gap-1 pt-1">
      {datas.map((data) => (
        <Celula
          key={paraIso(data)}
          emFoco={mesmoPeriodo(data, foco)}
          escolhida={mesmoPeriodo(data, valor)}
          atual={mesmoPeriodo(data, new Date())}
          aoClicar={() => aoEscolher(data)}
        >
          {nomear(data)}
        </Celula>
      ))}
    </div>
  )
}

interface PropsDaCelula {
  rotulo?: string
  emFoco: boolean
  escolhida: boolean
  /** Contém o dia de hoje. */
  atual: boolean
  aoClicar: () => void
  children: string | number
}

function Celula({ rotulo, emFoco, escolhida, atual, aoClicar, children }: PropsDaCelula) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      aria-pressed={escolhida}
      aria-current={atual ? 'date' : undefined}
      tabIndex={emFoco ? 0 : -1}
      onClick={aoClicar}
      className={`size-full rounded-interno transition-colors duration-(--tempo-toque) ease-troca ${corDaCelula(escolhida, atual)}`}
    >
      {children}
    </button>
  )
}

function corDaCelula(escolhida: boolean, atual: boolean): string {
  if (escolhida) return 'bg-primaria font-bold text-white'
  if (atual) return 'font-bold text-ativo inset-ring inset-ring-ativo hover:bg-superficie'
  return 'hover:bg-superficie'
}

/** Só a célula em foco entra na ordem do Tab. A grade que ainda está sumindo também tem a dela. */
function focarCelula(painel: HTMLElement | null) {
  painel?.querySelector<HTMLElement>('[tabindex="0"]:not([inert] *)')?.focus()
}
