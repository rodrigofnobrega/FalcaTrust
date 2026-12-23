import { useCallback, useRef, useState } from 'react'
import { Botao } from '../componentes/Botao'
import { Presenca } from '../componentes/Presenca'
import { formatarSaldo } from '../dinheiro'
import { lerConta } from '../saldo'
import { useConsulta } from '../useConsulta'
import { FolhaDeSaldo } from './FolhaDeSaldo'

/** Encolhe os valores longos para que caibam em 360 px. */
function tamanhoDoSaldo(centavos: number): string {
  if (Math.abs(centavos) >= 100_000_000) return 'text-titulo'
  if (Math.abs(centavos) >= 1_000_000) return 'text-total text-[40px]'
  return 'text-total'
}

/** Destaque do Resumo, que não depende do período mostrado. */
export function SaldoDaConta({ dataDeHoje }: { dataDeHoje: string }) {
  const destaque = useRef<HTMLDivElement>(null)
  const botaoInformar = useRef<HTMLButtonElement>(null)
  const [informando, setInformando] = useState(false)
  const conta = useConsulta(useCallback(() => lerConta(dataDeHoje), [dataDeHoje]))
  const saldo = conta?.saldo ?? 0

  function aoFechar() {
    setInformando(false)
    // Depois de informar, o botão que abriu a folha some e levaria o foco embora.
    const continua = botaoInformar.current && !botaoInformar.current.closest('[inert]')
    if (!continua) destaque.current?.focus()
  }

  return (
    <>
      <div ref={destaque} tabIndex={-1} inert={!conta} className="espera mt-2 outline-none">
        <p className="text-apoio">Na conta</p>
        <p className={`wrap-anywhere ${tamanhoDoSaldo(saldo)} ${saldo < 0 ? 'text-saida' : ''}`}>{formatarSaldo(saldo)}</p>
      </div>
      {conta && (
        <Presenca className="abre">
          {!conta.informada && (
            <div className="-ml-3 flex pt-1">
              <Botao ref={botaoInformar} variante="texto" onClick={() => setInformando(true)}>
                Informar quanto tenho
              </Botao>
            </div>
          )}
        </Presenca>
      )}
      {conta && informando && <FolhaDeSaldo conta={conta} aoFechar={aoFechar} />}
    </>
  )
}
