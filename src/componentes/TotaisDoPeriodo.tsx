import { formatarReais } from '../dinheiro'
import type { totaisDe } from '../periodo'
import { ValorComSinal } from './ValorComSinal'

const LINHA = 'flex min-h-9 items-center justify-between gap-3'

export function TotaisDoPeriodo({ gasto, entradas, saldo }: ReturnType<typeof totaisDe>) {
  return (
    <dl className="mt-3">
      <div className={LINHA}>
        <dt className="text-apoio">Entrou</dt>
        <dd className="font-semibold">
          {entradas ? <ValorComSinal tipo="entrada" valor={entradas} /> : formatarReais(0)}
        </dd>
      </div>
      <div className={LINHA}>
        <dt className="text-apoio">Sumiram com</dt>
        <dd className="font-semibold">{gasto ? <ValorComSinal tipo="saida" valor={gasto} /> : formatarReais(0)}</dd>
      </div>
      <div className={`border-t border-divisao ${LINHA}`}>
        <dt className="text-apoio">{saldo < 0 ? 'Faltou' : 'Sobrou'}</dt>
        <dd className="font-semibold">{formatarReais(Math.abs(saldo))}</dd>
      </div>
    </dl>
  )
}
