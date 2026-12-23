import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import { App } from './App'
import './index.css'
import { gerarLancamentos } from './recorrencias'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)

gerarSeVisivel()
// Instalado, o app pode ficar dias aberto em segundo plano.
document.addEventListener('visibilitychange', gerarSeVisivel)

// Ausentes fora de HTTPS e localhost.
void navigator.storage?.persist()

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
}

function gerarSeVisivel() {
  if (document.visibilityState === 'visible') gerarLancamentos().catch(reportError)
}
