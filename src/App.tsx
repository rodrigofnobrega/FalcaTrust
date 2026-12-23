import { useLayoutEffect, useState, type CSSProperties } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router'
import { sentidoDaTroca } from './animacao'
import { Icone, type NomeDoIcone } from './componentes/Icone'
import { Presenca } from './componentes/Presenca'
import { separarCategorias } from './db'
import { gerarLancamentos } from './recorrencias'
import { Ajustes } from './telas/Ajustes'
import { BotaoLancar } from './telas/BotaoLancar'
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

const COM_LANCAR = ['/', '/historico']

export function App() {
  const dataDeHoje = useHoje()
  const location = useLocation()
  const { pathname } = location
  const [troca, setTroca] = useState({ vez: 0, pathname, sentido: 0, rolagem: 0 })
  if (troca.pathname !== pathname) {
    const sentido = sentidoDaTroca(troca.pathname, pathname)
    setTroca({ vez: troca.vez + 1, pathname, sentido, rolagem: window.scrollY })
  }

  // Roda antes das consultas das telas, para o saldo do novo dia já aparecer com as recorrências dele.
  useLayoutEffect(() => {
    atualizarSeVisivel()
    // Instalado, o app pode ficar dias aberto em segundo plano.
    document.addEventListener('visibilitychange', atualizarSeVisivel)
    return () => document.removeEventListener('visibilitychange', atualizarSeVisivel)
  }, [dataDeHoje])

  // Este efeito roda antes do que inscreve o roteador, que fica em volta. Assim, ao voltar pelo navegador,
  // a folha aberta já está saindo e soltou o foco quando a tela muda.
  useLayoutEffect(() => {
    window.addEventListener('popstate', fecharDialogos)
    return () => window.removeEventListener('popstate', fecharDialogos)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      {/* O recorte esconde o que a tela que entra e a que sai têm além da borda, sem prender a rolagem. */}
      <main className="mx-auto w-full max-w-120 flex-1 overflow-clip px-5 pt-[calc(12px+env(safe-area-inset-top))] pb-6">
        <div
          className="relative"
          style={{ '--sentido': troca.sentido, '--rolagem': `${-troca.rolagem}px` } as CSSProperties}
        >
          <Presenca className="troca tela">
            {/* Pela vez, e não pelo endereço: a tela que ainda está saindo não volta, e a nova recebe o foco. */}
            <Routes key={troca.vez} location={location}>
              <Route path="/" element={<Resumo dataDeHoje={dataDeHoje} />} />
              <Route path="/historico" element={<Historico />} />
              <Route path="/ajustes" element={<Ajustes dataDeHoje={dataDeHoje} />} />
              <Route path="/ajustes/categorias" element={<Categorias />} />
              <Route path="/ajustes/recorrencias" element={<Recorrencias />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Presenca>
        </div>
        {/* Fora da tela, que ao deslizar deixaria o botão fixo preso nela. */}
        <Presenca>{COM_LANCAR.includes(pathname) && <BotaoLancar />}</Presenca>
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

function fecharDialogos() {
  document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach((dialogo) => dialogo.close())
}

function atualizarSeVisivel() {
  if (document.visibilityState !== 'visible') return
  separarCategorias().catch(reportError)
  gerarLancamentos().catch(reportError)
}
