import { Plus } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router'

export default function Layout() {
  const { pathname } = useLocation()
  const links = [
    { to: '/', label: 'Offres', active: pathname === '/' || pathname.startsWith('/offres') },
    { to: '/entretiens', label: 'Entretiens', active: pathname === '/entretiens' },
  ]

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 py-5 sm:px-9">
      <header className="mb-7 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link to="/" className="flex min-h-11 items-center text-2xl font-extrabold tracking-tight">
          TalentScan&nbsp;<span className="text-bleu">AI</span>
        </Link>
        <nav aria-label="Menu principal" className="order-last flex w-full gap-1 sm:order-none sm:w-auto">
          {links.map(({ to, label, active }) => (
            <Link key={to} to={to} aria-current={active ? 'page' : undefined} className={`flex min-h-11 items-center rounded-full px-4 font-semibold ${active ? 'bg-white' : 'hover:bg-white/60'}`}>
              {label}
            </Link>
          ))}
        </nav>
        <Link to="/offres/nouvelle" className="btn-soft ml-auto"><Plus size={18} />Nouvelle offre</Link>
      </header>

      <main><Outlet /></main>

      <footer className="mt-10 text-sm text-muted">
        Le score aide à décider. Aucun candidat n'est rejeté automatiquement.
      </footer>
    </div>
  )
}
