import { formatarReais } from '../dinheiro'
import type { totaisDe } from '../periodo'
import { ValorComSinal } from './ValorComSinal'

const LINHA = 'flex min-h-9 items-center justify-between gap-3'

/** Encolhe os valores longos para que caibam em 360 px. */
function tamanhoDoTotal(centavos: number): string {
  if (centavos >= 100_000_000) return 'text-titulo'
  if (centavos >= 1_000_000) return 'text-total text-[40px]'
  return 'text-total'
}

export function TotaisDoPeriodo({ gasto, entradas, saldo }: ReturnType<typeof totaisDe>) {
  return (
    <dl className="mt-4">
      <dt className="text-apoio">Sumiram com</dt>
      <dd className={`mb-3 *:font-bold ${tamanhoDoTotal(gasto)}`}>
        {gasto ? <ValorComSinal tipo="saida" valor={gasto} /> : formatarReais(0)}
      </dd>
      <div className={LINHA}>
        <dt className="text-apoio">Entrou</dt>
        <dd className="font-semibold">
          {entradas ? <ValorComSinal tipo="entrada" valor={entradas} /> : formatarReais(0)}
        </dd>
      </div>
      <div className={`border-t border-divisao ${LINHA}`}>
        <dt className="text-apoio">{saldo < 0 ? 'Faltou' : 'Sobrou'}</dt>
        <dd className="font-semibold">{formatarReais(Math.abs(saldo))}</dd>
      </div>
    </dl>
  )
}
