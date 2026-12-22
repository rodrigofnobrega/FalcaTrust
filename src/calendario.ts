import { addDays, addMonths, addYears, getDay, getWeeksInMonth, startOfMonth, startOfWeek } from 'date-fns'

export type Nivel = 'dias' | 'meses' | 'anos'

const ANOS_POR_PAGINA = 12

const NIVEIS = {
  dias: { andar: addDays, virar: addMonths, colunas: 7, coluna: getDay },
  meses: { andar: addMonths, virar: addYears, colunas: 3, coluna: (data: Date) => data.getMonth() % 3 },
  anos: {
    andar: addYears,
    virar: (data: Date, paginas: number) => addYears(data, paginas * ANOS_POR_PAGINA),
    colunas: 3,
    coluna: (data: Date) => data.getFullYear() % 3,
  },
}

/** Mesma posição em outra página: outro mês, outro ano ou outros doze anos. */
export function virarPagina(foco: Date, nivel: Nivel, paginas: number): Date {
  return NIVEIS[nivel].virar(foco, paginas)
}

/** Data que recebe o foco depois da tecla, ou null se ela não mover o foco. */
export function moverFoco(foco: Date, nivel: Nivel, tecla: string): Date | null {
  const { andar, colunas, coluna } = NIVEIS[nivel]

  switch (tecla) {
    case 'ArrowLeft':
      return andar(foco, -1)
    case 'ArrowRight':
      return andar(foco, 1)
    case 'ArrowUp':
      return andar(foco, -colunas)
    case 'ArrowDown':
      return andar(foco, colunas)
    case 'Home':
      return andar(foco, -coluna(foco))
    case 'End':
      return andar(foco, colunas - 1 - coluna(foco))
    case 'PageUp':
      return virarPagina(foco, nivel, -1)
    case 'PageDown':
      return virarPagina(foco, nivel, 1)
    default:
      return null
  }
}

/** Semanas de domingo a sábado que cobrem o mês, com os dias vizinhos que as completam. */
export function semanasDoMes(data: Date): Date[][] {
  const inicio = startOfWeek(startOfMonth(data))
  return Array.from({ length: getWeeksInMonth(data) }, (_, semana) =>
    Array.from({ length: 7 }, (_, dia) => addDays(inicio, semana * 7 + dia)),
  )
}

/** A mesma data em cada mês do ano, ou no último dia dos meses mais curtos. */
export function mesesDoAno(data: Date): Date[] {
  return Array.from({ length: 12 }, (_, mes) => addMonths(data, mes - data.getMonth()))
}

/** A mesma data em cada um dos doze anos da página. */
export function anosDaPagina(data: Date): Date[] {
  const posicao = data.getFullYear() % ANOS_POR_PAGINA
  return Array.from({ length: ANOS_POR_PAGINA }, (_, ano) => addYears(data, ano - posicao))
}
