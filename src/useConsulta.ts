import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'

/**
 * Resultado da consulta, refeita sempre que os dados dela mudam, ou undefined enquanto carrega.
 * A função precisa ser estável: declare-a fora do componente ou use `useCallback`.
 */
export function useConsulta<T>(consulta: () => Promise<T>): T | undefined {
  const [resultado, setResultado] = useState<T>()

  useEffect(() => {
    // Sem `reportError`, o Dexie engoliria o erro. Solto, ele receberia o `this` do Dexie e falharia.
    const assinatura = liveQuery(consulta).subscribe(setResultado, (erro) => reportError(erro))
    return () => assinatura.unsubscribe()
  }, [consulta])

  return resultado
}
