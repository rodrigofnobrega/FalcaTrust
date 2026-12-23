const TRACOS = {
  abaixo: 'M6 9l6 6 6-6',
  ajustes: 'M4 8h9.5M18.5 8H20M4 16h1.5M10.5 16H20M13.5 8a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M5.5 16a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  alerta: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7.5v5M12 16.2v.1',
  calendario: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M8 3v4M16 3v4',
  direita: 'M9 5l7 7-7 7',
  entrada: 'M17 7L7 17M15 17H7V9',
  esquerda: 'M15 5l-7 7 7 7',
  etiqueta: 'M4 5a1 1 0 0 1 1-1h7l8 8-8 8-8-8zM8.5 8.4v.1',
  fechar: 'M6 6l12 12M18 6L6 18',
  historico: 'M4 6h16M4 12h16M4 18h10',
  lapis: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  mais: 'M12 5v14M5 12h14',
  repetir: 'M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5',
  resumo: 'M5 20v-9M12 20V4M19 20v-6',
  saida: 'M7 17L17 7M9 7h8v8',
}

export type NomeDoIcone = keyof typeof TRACOS

interface Props {
  nome: NomeDoIcone
  tamanho?: number
  className?: string
}

export function Icone({ nome, tamanho = 22, className = '' }: Props) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={TRACOS[nome]} />
    </svg>
  )
}
