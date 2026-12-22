import { Navigate, NavLink, Route, Routes } from 'react-router'
import { Ajustes } from './telas/Ajustes'
import { Historico } from './telas/Historico'
import { Resumo } from './telas/Resumo'

const links = [
  { para: '/', texto: 'Resumo' },
  { para: '/historico', texto: 'Histórico' },
  { para: '/ajustes', texto: 'Ajustes' },
]

export function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex-1 p-4">
        <Routes>
          <Route path="/" element={<Resumo />} />
          <Route path="/historico" element={<Historico />} />
          <Route path="/ajustes" element={<Ajustes />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <nav aria-label="Principal" className="sticky bottom-0 flex border-t bg-white">
        {links.map(({ para, texto }) => (
          <NavLink
            key={para}
            to={para}
            className="flex min-h-14 flex-1 items-center justify-center aria-[current=page]:font-bold aria-[current=page]:underline"
          >
            {texto}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
