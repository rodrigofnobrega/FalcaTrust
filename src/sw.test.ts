import { build, type Rolldown } from 'vite'
import { expect, test } from 'vitest'

test('o service worker guarda a página e todos os assets do build', async () => {
  const { output } = (await build({
    logLevel: 'silent',
    build: { write: false },
  })) as Rolldown.RolldownOutput

  const sw = output.find((arquivo) => arquivo.fileName === 'sw.js') as Rolldown.OutputChunk
  const assets = output.map((arquivo) => arquivo.fileName).filter((nome) => nome.startsWith('assets/'))

  expect(assets.some((nome) => nome.endsWith('.js'))).toBe(true)
  expect(assets.some((nome) => nome.endsWith('.css'))).toBe(true)
  expect(sw.code).toContain(JSON.stringify(['./', ...assets]))
  expect(sw.code).not.toMatch(/__ARQUIVOS__|__VERSAO__|\bimport\b|\bexport\b/)
})
