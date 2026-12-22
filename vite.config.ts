import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Informa ao service worker quais arquivos do build guardar para uso offline. */
function precache(): Plugin {
  return {
    name: 'precache',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const sw = bundle['sw.js']
      if (sw?.type !== 'chunk') return this.error('sw.js não foi gerado')

      const assets = Object.keys(bundle).filter((nome) => nome.startsWith('assets/'))
      const arquivos = JSON.stringify(['./', ...assets])
      const versao = JSON.stringify(Date.now().toString(36))
      sw.code = sw.code
        .replace('__ARQUIVOS__', () => arquivos)
        .replace('__VERSAO__', () => versao)
    },
  }
}

export default defineConfig({
  // Relativo porque o GitHub Pages serve o app em /FalcaTrust/, não na raiz.
  base: './',
  plugins: [react(), tailwindcss(), precache()],
  build: {
    rolldownOptions: {
      input: ['index.html', 'src/sw.ts'],
      output: {
        // O endereço do service worker precisa ser o mesmo em todas as versões.
        entryFileNames: ({ name }) => (name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js'),
      },
    },
  },
})
