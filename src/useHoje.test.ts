import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { hoje } from './datas'
import { observarRelogio } from './useHoje'

const UM_MINUTO = 60_000

let vistos: string[]
let parar: () => void

function abrirAs(agora: string) {
  vi.useFakeTimers({ now: new Date(agora) })
  vistos = []
  parar = observarRelogio(() => vistos.push(hoje()))
}

beforeEach(() => {
  vi.stubEnv('TZ', 'America/Sao_Paulo')
  vi.stubGlobal('document', new EventTarget())
})

afterEach(() => {
  parar()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test.each([
  ['2027-01-31', '2027-02-01'],
  ['2026-12-31', '2027-01-01'],
])('com a tela aberta em %s, percebe a chegada de %s à meia-noite', (antes, depois) => {
  abrirAs(`${antes}T23:50:20-03:00`)
  vi.advanceTimersByTime(9 * UM_MINUTO + 39_999)
  expect(new Set(vistos)).toEqual(new Set([antes]))
  vi.advanceTimersByTime(1)
  expect(vistos.at(-1)).toBe(depois)
})

test('percebe em até um minuto o dia que virou com o computador dormindo', () => {
  abrirAs('2027-01-31T22:00:00-03:00')
  // Acordado, o relógio está certo, mas o temporizador continua de onde parou.
  vi.setSystemTime(new Date('2027-02-01T07:00:00-03:00'))
  vi.advanceTimersByTime(UM_MINUTO)
  expect(vistos).toEqual(['2027-02-01'])
})

test('confere na hora em que a página volta a ficar visível', () => {
  abrirAs('2027-01-31T22:00:00-03:00')
  document.dispatchEvent(new Event('visibilitychange'))
  expect(vistos).toEqual(['2027-01-31'])
})

test('depois de encerrada, não confere mais nem deixa temporizador', () => {
  abrirAs('2027-01-31T22:00:00-03:00')
  parar()
  document.dispatchEvent(new Event('visibilitychange'))
  expect(vi.getTimerCount()).toBe(0)
  expect(vistos).toEqual([])
})
