import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { Cabecalho } from '../componentes/Cabecalho'
import { Item, LINHA } from '../componentes/Item'
import { Segmentado } from '../componentes/Segmentado'
import { db } from '../db'
import { formatarSaldo } from '../dinheiro'
import { plural } from '../plural'
import { lerConta, type Conta } from '../saldo'
import { escolherTema, useTema, type Tema } from '../tema'
import { useConsulta } from '../useConsulta'
import { Backup } from './Backup'
import { FolhaDeSaldo } from './FolhaDeSaldo'

const TEMAS: { valor: Tema; texto: string }[] = [
  { valor: 'sistema', texto: 'Sistema' },
  { valor: 'claro', texto: 'Claro' },
  { valor: 'escuro', texto: 'Escuro' },
]

const contarCategorias = () => db.categorias.count()
const contarRecorrencias = () => db.recorrencias.count()

export function Ajustes({ dataDeHoje }: { dataDeHoje: string }) {
  const conta = useConsulta(useCallback(() => lerConta(dataDeHoje), [dataDeHoje]))
  const categorias = useConsulta(contarCategorias)
  const recorrencias = useConsulta(contarRecorrencias)
  const tema = useTema()
  const [informandoSaldo, setInformandoSaldo] = useState(false)

  return (
    <>
      <Cabecalho titulo="Ajustes" />
      <h2 className="mb-2 text-secao">Tema</h2>
      <Segmentado rotulo="Tema" opcoes={TEMAS} valor={tema} aoMudar={escolherTema} />
      <h2 className="mt-8 mb-2 text-secao">Organização</h2>
      <button type="button" className={LINHA} onClick={() => setInformandoSaldo(true)}>
        <Item titulo="Saldo da conta" detalhe={descreverConta(conta)} icone="direita" />
      </button>
      <Link to="/ajustes/categorias" className={LINHA}>
        <Item
          titulo="Categorias"
          detalhe={descreverTotal(categorias, 'Nenhuma cadastrada', 'cadastrada', 'cadastradas')}
          icone="direita"
        />
      </Link>
      <Link to="/ajustes/recorrencias" className={LINHA}>
        <Item
          titulo="Recorrências"
          detalhe={descreverTotal(recorrencias, 'Nada se repete', 'ativa', 'ativas')}
          icone="direita"
        />
      </Link>
      <Backup />

      {conta && informandoSaldo && <FolhaDeSaldo conta={conta} aoFechar={() => setInformandoSaldo(false)} />}
    </>
  )
}

function descreverConta(conta: Conta | undefined): string {
  if (!conta) return '…'
  return conta.informada ? formatarSaldo(conta.saldo) : 'Ainda não informado neste mês'
}

function descreverTotal(total: number | undefined, nenhum: string, um: string, varios: string): string {
  if (total === undefined) return '…'
  if (total === 0) return nenhum
  return plural(total, um, varios)
}
