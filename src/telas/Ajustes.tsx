import { Link } from 'react-router'
import { Cabecalho } from '../componentes/Cabecalho'
import { Item, LINHA } from '../componentes/Item'
import { db } from '../db'
import { plural } from '../plural'
import { useConsulta } from '../useConsulta'

const contarCategorias = () => db.categorias.count()

export function Ajustes() {
  const total = useConsulta(contarCategorias)

  return (
    <>
      <Cabecalho titulo="Ajustes" />
      <h2 className="mb-2 text-secao">Organização</h2>
      <Link to="/ajustes/categorias" className={LINHA}>
        <Item titulo="Categorias" detalhe={descreverTotal(total)} icone="direita" />
      </Link>
    </>
  )
}

function descreverTotal(total?: number): string {
  if (total === undefined) return '…'
  if (total === 0) return 'Nenhuma cadastrada'
  return plural(total, 'cadastrada', 'cadastradas')
}
