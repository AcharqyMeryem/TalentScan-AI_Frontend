import { Briefcase, LayoutDashboard, Upload, Users } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'

const links = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/jobs', label: "Offres d'emploi", icon: Briefcase },
  { to: '/candidates', label: 'Candidats', icon: Users },
  { to: '/upload', label: 'Importer des CV', icon: Upload },
]

export default function Layout() {
  return (
    <div className="min-h-screen lg:flex">
      {/* Menu : à gauche sur ordinateur, en haut sur téléphone */}
      <header className="flex flex-col bg-noir px-4 py-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:py-7">
        <Link to="/" className="px-3 text-[1.4rem] font-extrabold whitespace-nowrap [font-stretch:112%] lg:mb-7">
          TalentScan <span className="text-rouge-vif">AI</span>
        </Link>

        <nav aria-label="Menu principal" className="mt-3 grid grid-cols-2 gap-1 lg:mt-0 lg:grid-cols-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-md px-3 leading-tight ${isActive ? 'bg-white font-bold text-ink [&_svg]:text-rouge' : 'font-medium text-[#d8d8d8] hover:bg-[#2a2a2a]'}`
              }
            >
              <Icon size={20} className="shrink-0" />{label}
            </NavLink>
          ))}
        </nav>

        <p className="mt-auto hidden px-3 text-sm text-pale lg:block">
          Le score aide à décider. Aucun candidat n'est rejeté automatiquement.
        </p>
      </header>

      <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-8 sm:px-10">
        <Outlet />
        <p className="mt-10 text-sm text-muted lg:hidden">
          Le score aide à décider. Aucun candidat n'est rejeté automatiquement.
        </p>
      </main>
    </div>
  )
}
