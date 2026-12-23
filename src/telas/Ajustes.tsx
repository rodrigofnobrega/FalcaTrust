import { Link } from 'react-router'
import { Cabecalho } from '../componentes/Cabecalho'
import { Item, LINHA } from '../componentes/Item'
import { db } from '../db'
import { plural } from '../plural'
import { useConsulta } from '../useConsulta'
import { Backup } from './Backup'

const contarCategorias = () => db.categorias.count()
const contarRecorrencias = () => db.recorrencias.count()

export function Ajustes() {
  const categorias = useConsulta(contarCategorias)
  const recorrencias = useConsulta(contarRecorrencias)

  return (
    <>
      <Cabecalho titulo="Ajustes" />
      <h2 className="mb-2 text-secao">Organização</h2>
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
    </>
  )
}

function descreverTotal(total: number | undefined, nenhum: string, um: string, varios: string): string {
  if (total === undefined) return '…'
  if (total === 0) return nenhum
  return plural(total, um, varios)
}
