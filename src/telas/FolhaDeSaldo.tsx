import { useRef, useState, type SubmitEvent } from 'react'
import { Botao } from '../componentes/Botao'
import { CampoDeValor } from '../componentes/CampoDeValor'
import { Folha } from '../componentes/Folha'
import { MensagemDeErro } from '../componentes/MensagemDeErro'
import { Segmentado } from '../componentes/Segmentado'
import { informarSaldo, type Conta } from '../saldo'

type Situacao = 'azul' | 'vermelho'

const SITUACOES: { valor: Situacao; texto: string }[] = [
  { valor: 'azul', texto: 'No azul' },
  { valor: 'vermelho', texto: 'No vermelho' },
]

interface Props {
  conta: Conta
  aoFechar: () => void
}

export function FolhaDeSaldo({ conta, aoFechar }: Props) {
  // Sem nada informado, a soma dos gastos abriria a folha no vermelho sem a pessoa ter dito isso.
  const saldo = conta.informada ? conta.saldo : 0
  const folha = useRef<HTMLDialogElement>(null)
  const [situacao, setSituacao] = useState<Situacao>(saldo < 0 ? 'vermelho' : 'azul')
  const [valor, setValor] = useState(Math.abs(saldo))
  const [falha, setFalha] = useState<string | null>(null)

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    setFalha(null)

    try {
      await informarSaldo(situacao === 'vermelho' ? -valor : valor)
      folha.current?.close()
    } catch {
      setFalha('O aparelho não deixou gravar. O que você digitou continua aqui: tente de novo.')
    }
  }

  return (
    <Folha ref={folha} titulo="Quanto tem na conta?" aoFechar={aoFechar}>
      <form noValidate onSubmit={salvar} className="grid gap-4">
        <Segmentado rotulo="Situação da conta" opcoes={SITUACOES} valor={situacao} aoMudar={setSituacao} />
        <CampoDeValor
          rotulo="Valor hoje"
          dica="Copie o valor que aparece no seu banco. Daqui em diante, cada lançamento soma ou desconta dele. Todo dia 1º, o saldo recomeça do zero, sem herdar sobra nem dívida."
          valor={valor}
          aoMudar={setValor}
        />
        <div className="mt-2 grid gap-2">
          {falha && <MensagemDeErro>{falha}</MensagemDeErro>}
          <Botao type="submit">Salvar</Botao>
        </div>
      </form>
    </Folha>
  )
}
