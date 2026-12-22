import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { descreverData, hoje } from './datas'

beforeEach(() => {
  vi.stubEnv('TZ', 'America/Sao_Paulo')
  vi.useFakeTimers({ now: new Date('2026-12-22T23:30:00-03:00') })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

test('usa o dia do aparelho, mesmo quando em UTC já é o dia seguinte', () => {
  expect(new Date().toISOString()).toMatch(/^2026-12-23/)
  expect(hoje()).toBe('2026-12-22')
})

test('descreve a data e destaca o dia de hoje', () => {
  expect(descreverData('2026-12-22')).toBe('Hoje, 22 de dezembro de 2026')
  expect(descreverData('2026-12-01')).toBe('1 de dezembro de 2026')
})
