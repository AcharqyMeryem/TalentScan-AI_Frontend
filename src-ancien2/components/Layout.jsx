import { Upload } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'

const links = [
  { to: '/', label: 'Tableau de bord' },
  { to: '/jobs', label: "Offres d'emploi" },
  { to: '/candidates', label: 'Candidats' },
]

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-wine text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
          <Link to="/" className="font-title text-xl font-bold lg:w-52">TalentScan AI</Link>

          <nav aria-label="Menu principal" className="order-last flex w-full flex-wrap justify-center gap-1 md:order-none md:w-auto">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-2 ${isActive ? 'bg-white font-semibold text-wine' : 'text-rose hover:bg-wine-dark'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex justify-end lg:w-52">
            <Link to="/upload" className="btn-soft"><Upload size={18} />Importer des CV</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8">
        <Outlet />
      </main>

      <footer className="px-5 pb-6 text-center text-base text-muted">
        Le score aide à décider. Aucun candidat n'est rejeté automatiquement.
      </footer>
    </div>
  )
}
