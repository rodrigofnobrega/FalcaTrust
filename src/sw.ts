/// <reference lib="webworker" />
// Torna o arquivo um módulo, para que `self` possa ser declarado de novo.
export {}
declare const self: ServiceWorkerGlobalScope

// Preenchidos no build pelo plugin `precache` do vite.config.ts.
declare const __VERSAO__: string
declare const __ARQUIVOS__: string[]

// O prefixo evita apagar caches de outros apps hospedados na mesma origem.
const PREFIXO = 'falcatrust-'
const CACHE = PREFIXO + __VERSAO__

self.addEventListener('install', (evento) => {
  // `reload` ignora o cache HTTP, que poderia devolver o index.html da versão anterior.
  const pedidos = __ARQUIVOS__.map((url) => new Request(url, { cache: 'reload' }))
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(pedidos)))
})

// Sem skipWaiting: a versão nova só assume quando o app é fechado, para não
// apagar arquivos que a versão aberta ainda pode carregar.
self.addEventListener('activate', (evento) => {
  evento.waitUntil(apagarCachesAntigos())
})

self.addEventListener('fetch', (evento) => {
  evento.respondWith(responder(evento.request))
})

async function apagarCachesAntigos() {
  const nomes = await caches.keys()
  const antigos = nomes.filter((nome) => nome.startsWith(PREFIXO) && nome !== CACHE)
  await Promise.all(antigos.map((nome) => caches.delete(nome)))
}

async function responder(pedido: Request) {
  const cache = await caches.open(CACHE)
  // Com `Vary: Origin`, os assets pedidos com `crossorigin` não seriam encontrados no cache.
  const guardado = await cache.match(pedido.mode === 'navigate' ? './' : pedido, { ignoreVary: true })
  return guardado ?? fetch(pedido)
}
