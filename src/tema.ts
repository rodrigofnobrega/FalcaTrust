import { useSyncExternalStore } from 'react'

export type Tema = 'sistema' | 'claro' | 'escuro'

declare global {
  interface Window {
    /** Definida no <head> do index.html, para valer antes da primeira pintura. */
    aplicarTema: (tema: Tema) => void
  }
}

// Preferência do aparelho: fica fora do banco e do backup. O index.html lê a mesma chave.
const CHAVE = 'falcatrust-tema'

export function temaValido(valor: unknown): Tema {
  return valor === 'claro' || valor === 'escuro' ? valor : 'sistema'
}

export function lerTema(): Tema {
  try {
    return temaValido(localStorage.getItem(CHAVE))
  } catch {
    return 'sistema'
  }
}

// Em memória, para a escolha valer mesmo quando o armazenamento está bloqueado.
let atual: Tema | undefined
const ouvintes = new Set<() => void>()

const temaAtual = () => (atual ??= lerTema())

function observar(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

function mudar(tema: Tema) {
  atual = tema
  window.aplicarTema(tema)
  ouvintes.forEach((ouvinte) => ouvinte())
}

export function escolherTema(tema: Tema) {
  try {
    localStorage.setItem(CHAVE, tema)
  } catch {
    // Sem armazenamento, a escolha vale até o app ser fechado.
  }
  mudar(tema)
}

export function acompanharOutrasAbas() {
  window.addEventListener('storage', ({ key, newValue }) => {
    if (key === CHAVE) mudar(temaValido(newValue))
  })
}

export function useTema(): Tema {
  return useSyncExternalStore(observar, temaAtual)
}
