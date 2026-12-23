import { Bar, BarChart, Tooltip, XAxis, YAxis } from 'recharts'
import { db, type Lancamento } from '../db'
import { formatarReais } from '../dinheiro'
import { evolucaoDosGastos, gastosPorCategoria, nomeDoPonto, rotuloDoEixo, type Ponto } from '../graficos'
import type { Periodo, Recorte } from '../periodo'
import { useConsulta } from '../useConsulta'
import { EstadoVazio } from './EstadoVazio'
import { Presenca } from './Presenca'

/** `--tempo-valor` e `--ease-entrada`, que o Recharts não lê do CSS. Ele respeita `prefers-reduced-motion`. */
const ANIMACAO = { animationDuration: 480, animationEasing: 'cubic-bezier(0.16,1,0.3,1)' } as const

const SEM_MARGEM = { top: 0, right: 0, bottom: 0, left: 0 }

// As folgas em cima e dos lados são do balão e do contorno, que passa 2 px da barra.
const MARGEM_DA_EVOLUCAO = { top: 40, right: 2, bottom: 0, left: 2 }

// `paintOrder` deixa o preenchimento por cima: sobra metade do traço, por fora, sem engrossar nem esconder a barra.
const BARRA_APONTADA = { stroke: 'var(--color-texto)', strokeWidth: 4, paintOrder: 'stroke' }

const listarNomes = () => db.categorias.toArray()

interface Props {
  recorte: Recorte
  periodo: Periodo
  /** Os do período, já conferidos por quem chama. */
  lancamentos: Lancamento[]
}

/** Carregado sob demanda, por causa do tamanho do Recharts. */
export default function Graficos({ recorte, periodo, lancamentos }: Props) {
  const categorias = useConsulta(listarNomes)
  const porCategoria = categorias && gastosPorCategoria(lancamentos, categorias)

  return (
    <div className="relative">
      <Presenca className="troca">
        {porCategoria?.length === 0 && (
          <EstadoVazio icone="resumo" titulo="Nada sumiu por aqui" texto="Só entrou dinheiro. Nenhum gasto para investigar." />
        )}
        {porCategoria && porCategoria.length > 0 && (
          <div>
            <section aria-label="Gastos por categoria">
              <h2 className="mt-8 mb-2 text-secao">Os suspeitos</h2>
              <ul>
                {porCategoria.map(({ id, nome, gasto }) => (
                  <li key={id} className="py-[7px]">
                    <div className="mb-1.5 flex items-end justify-between gap-3">
                      <span className="min-w-0 wrap-anywhere">{nome}</span>
                      <span className="font-semibold whitespace-nowrap">{formatarReais(gasto)}</span>
                    </div>
                    {/* Um gráfico por categoria deixa o nome quebrar linha, o que o eixo do Recharts não faz. */}
                    <BarraDaCategoria gasto={gasto} maior={porCategoria[0].gasto} />
                  </li>
                ))}
              </ul>
            </section>
            <Presenca className="troca">
              {recorte !== 'dia' && <Evolucao recorte={recorte} pontos={evolucaoDosGastos(recorte, periodo, lancamentos)} />}
            </Presenca>
          </div>
        )}
      </Presenca>
    </div>
  )
}

function BarraDaCategoria({ gasto, maior }: { gasto: number; maior: number }) {
  return (
    <div aria-hidden="true">
      <BarChart
        responsive
        layout="vertical"
        data={[{ gasto }]}
        margin={SEM_MARGEM}
        accessibilityLayer={false}
        style={{ width: '100%', height: 8 }}
      >
        <XAxis type="number" domain={[0, maior]} hide />
        <YAxis type="category" hide />
        <Bar
          dataKey="gasto"
          barSize={8}
          radius={4}
          minPointSize={8}
          fill="var(--color-primaria)"
          background={{ fill: 'var(--color-superficie)', radius: 4 }}
          {...ANIMACAO}
        />
      </BarChart>
    </div>
  )
}

function Evolucao({ recorte, pontos }: { recorte: Recorte; pontos: Ponto[] }) {
  const unidade = recorte === 'ano' ? 'mês' : 'dia'
  const pior = pontos.reduce((maior, ponto) => (ponto.gasto > maior.gasto ? ponto : maior))

  return (
    <section aria-label="Evolução dos gastos">
      <h2 className="mt-8 mb-2 text-secao">Quando foi</h2>
      <p className="text-rotulo text-apoio">
        Pior {unidade}: {nomeDoPonto(pior.data)}, com {formatarReais(pior.gasto)}.
      </p>
      <p className="text-rotulo text-apoio">Toque em uma barra, ou use as setas, para ver o valor.</p>
      <BarChart
        responsive
        data={pontos}
        margin={MARGEM_DA_EVOLUCAO}
        barCategoryGap={1.5}
        aria-label={`Gastos por ${unidade}. Use as setas para a esquerda e para a direita.`}
        style={{ width: '100%', height: 190 }}
      >
        <XAxis
          dataKey="data"
          interval={0}
          tickLine={false}
          axisLine={{ stroke: 'var(--color-divisao)' }}
          tick={{ fill: 'var(--color-apoio)', fontSize: 12 }}
          tickFormatter={(_, posicao) => rotuloDoEixo(recorte, posicao)}
        />
        <Tooltip
          cursor={<MarcaDaPosicao />}
          position={{ y: 0 }}
          isAnimationActive={false}
          content={({ active, payload }) => {
            const ponto = payload?.[0]?.payload as Ponto | undefined
            return (
              <p role="status" className="rounded-interno border border-divisao bg-elevado px-3 py-1 text-rotulo shadow-elevado">
                {active && ponto && `${nomeDoPonto(ponto.data)}: ${formatarReais(ponto.gasto)}`}
              </p>
            )
          }}
        />
        <Bar
          dataKey="gasto"
          radius={[4, 4, 0, 0]}
          minPointSize={(gasto) => (gasto ? 3 : 0)}
          fill="var(--color-primaria)"
          activeBar={BARRA_APONTADA}
          {...ANIMACAO}
        />
      </BarChart>
      {/* No `table`, o `sr-only` não recorta o `caption`, que fica fora da caixa da tabela. */}
      <div className="sr-only">
        <table>
          <caption>
            Gastos por {unidade}, só onde houve gasto
          </caption>
          <tbody>
            {pontos
              .filter(({ gasto }) => gasto > 0)
              .map(({ data, gasto }) => (
                <tr key={data}>
                  <th scope="row">{nomeDoPonto(data)}</th>
                  <td>{formatarReais(gasto)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** Ponto sob o eixo, para quem usa o teclado saber onde está mesmo em um dia sem barra. */
function MarcaDaPosicao({ x = 0, y = 0, width = 0, height = 0 }) {
  return <circle cx={x + width / 2} cy={y + height + 5} r={2.5} fill="var(--color-texto)" />
}
