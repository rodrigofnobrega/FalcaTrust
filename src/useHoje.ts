import { startOfTomorrow } from 'date-fns'
import { useSyncExternalStore } from 'react'
import { hoje } from './datas'

const UM_MINUTO = 60_000

/** A data de hoje, que muda sozinha quando o dia vira com a tela aberta. */
export function useHoje(): string {
  return useSyncExternalStore(observarRelogio, hoje)
}

/** Chama `conferir` à meia-noite e sempre que o dia pode ter mudado. Devolve a função que encerra a espera. */
export function observarRelogio(conferir: () => void): () => void {
  let temporizador: ReturnType<typeof setTimeout>

  function esperar() {
    // O temporizador para enquanto o computador dorme. Sem o limite, acordaria horas depois da meia-noite.
    const espera = Math.min(startOfTomorrow().getTime() - Date.now(), UM_MINUTO)
    temporizador = setTimeout(() => {
      conferir()
      esperar()
    }, espera)
  }

  esperar()
  document.addEventListener('visibilitychange', conferir)
  return () => {
    clearTimeout(temporizador)
    document.removeEventListener('visibilitychange', conferir)
  }
}
