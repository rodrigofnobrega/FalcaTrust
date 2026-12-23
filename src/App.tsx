import { useLayoutEffect } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router'
import { Icone, type NomeDoIcone } from './componentes/Icone'
import { separarCategorias } from './db'
import { gerarLancamentos } from './recorrencias'
import { Ajustes } from './telas/Ajustes'
import { Categorias } from './telas/Categorias'
import { Historico } from './telas/Historico'
import { Recorrencias } from './telas/Recorrencias'
import { Resumo } from './telas/Resumo'
import { useHoje } from './useHoje'

const abas: { para: string; texto: string; icone: NomeDoIcone }[] = [
  { para: '/', texto: 'Resumo', icone: 'resumo' },
  { para: '/historico', texto: 'Histórico', icone: 'historico' },
  { para: '/ajustes', texto: 'Ajustes', icone: 'ajustes' },
]

export function App() {
  const dataDeHoje = useHoje()

  // Roda antes das consultas das telas, para o saldo do novo dia já aparecer com as recorrências dele.
  useLayoutEffect(() => {
    atualizarSeVisivel()
    // Instalado, o app pode ficar dias aberto em segundo plano.
    document.addEventListener('visibilitychange', atualizarSeVisivel)
    return () => document.removeEventListener('visibilitychange', atualizarSeVisivel)
  }, [dataDeHoje])

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto w-full max-w-120 flex-1 px-5 pt-[calc(12px+env(safe-area-inset-top))] pb-6">
        <Routes>
          <Route path="/" element={<Resumo dataDeHoje={dataDeHoje} />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/ajustes" element={<Ajustes dataDeHoje={dataDeHoje} />} />
          <Route path="/ajustes/categorias" element={<Categorias />} />
          <Route path="/ajustes/recorrencias" element={<Recorrencias />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav
        aria-label="Principal"
        className="sticky bottom-0 border-t border-divisao bg-fundo pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto flex h-18 max-w-120">
          {abas.map(({ para, texto, icone }) => (
            <NavLink
              key={para}
              to={para}
              className="group flex flex-1 flex-col items-center justify-center rounded-base text-[13px] text-apoio -outline-offset-4 aria-[current=page]:font-semibold aria-[current=page]:text-ativo"
            >
              <span className="grid h-8 w-14 place-items-center rounded-pilula transition-colors duration-(--tempo-estado) ease-troca group-aria-[current=page]:bg-selecao">
                <Icone nome={icone} />
              </span>
              {texto}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

function atualizarSeVisivel() {
  if (document.visibilityState !== 'visible') return
  separarCategorias().catch(reportError)
  gerarLancamentos().catch(reportError)
}
