import { useRef, useState, type SubmitEvent } from 'react'
import * as z from 'zod/mini'
import { AvisoDeRascunho } from '../componentes/AvisoDeRascunho'
import { Botao } from '../componentes/Botao'
import { CampoDeValor } from '../componentes/CampoDeValor'
import { Folha } from '../componentes/Folha'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Presenca } from '../componentes/Presenca'
import { Segmentado } from '../componentes/Segmentado'
import { hoje } from '../datas'
import { useRascunho, type CamposDoRascunho } from '../rascunhos'
import { informarSaldo, type Conta } from '../saldo'

type Situacao = 'azul' | 'vermelho'

const SITUACOES: { valor: Situacao; texto: string }[] = [
  { valor: 'azul', texto: 'No azul' },
  { valor: 'vermelho', texto: 'No vermelho' },
]

interface Preenchido {
  situacao: Situacao
  /** Inteiro em centavos, sem sinal. */
  valor: number
}

const CAMPOS: CamposDoRascunho<Preenchido> = {
  situacao: z.enum(['azul', 'vermelho']),
  valor: z.int().check(z.nonnegative()),
}

interface Props {
  conta: Conta
  aoFechar: () => void
}

export function FolhaDeSaldo({ conta, aoFechar }: Props) {
  // Sem nada informado, a soma dos gastos abriria a folha no vermelho sem a pessoa ter dito isso.
  const saldo = conta.informada ? conta.saldo : 0
  const folha = useRef<HTMLDialogElement>(null)
  // O mês na chave faz o digitado em um não aparecer no outro, que recomeça do zero.
  const { valores, definir, recuperado, descartar, apagar } = useRascunho(
    `saldo-${hoje().slice(0, 'AAAA-MM'.length)}`,
    CAMPOS,
    (): Preenchido => ({ situacao: saldo < 0 ? 'vermelho' : 'azul', valor: Math.abs(saldo) }),
  )
  const { situacao, valor } = valores
  const [falha, setFalha] = useState<string | null>(null)

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    setFalha(null)

    try {
      await informarSaldo(situacao === 'vermelho' ? -valor : valor)
      apagar()
      folha.current?.close()
    } catch {
      setFalha('O aparelho não deixou gravar. O que você digitou continua aqui: tente de novo.')
    }
  }

  function descartarRascunho() {
    descartar()
    setFalha(null)
  }

  return (
    <Folha ref={folha} titulo="Quanto tem na conta?" aoFechar={aoFechar}>
      <form noValidate onSubmit={salvar} className="flex flex-col gap-4">
        <Presenca className="abre -mb-4 *:*:mb-4">
          {recuperado && <AvisoDeRascunho aoDescartar={descartarRascunho} />}
        </Presenca>
        <Segmentado
          rotulo="Situação da conta"
          opcoes={SITUACOES}
          valor={situacao}
          aoMudar={(nova) => definir({ ...valores, situacao: nova })}
        />
        <CampoDeValor
          rotulo="Valor hoje"
          dica="Copie o valor que aparece no seu banco. Daqui em diante, cada lançamento soma ou desconta dele. Todo dia 1º, o saldo recomeça do zero, sem herdar sobra nem dívida."
          valor={valor}
          aoMudar={(novo) => definir({ ...valores, valor: novo })}
        />
        <div className="mt-2 flex flex-col gap-2">
          <Presenca className="abre -mb-2 *:*:mb-2">{falha && <MensagemDeErro>{falha}</MensagemDeErro>}</Presenca>
          <Botao type="submit">Salvar</Botao>
        </div>
      </form>
    </Folha>
  )
}
