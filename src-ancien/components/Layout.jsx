import { NavLink, Outlet } from 'react-router'

const links = [
    { to: '/', label: 'Tableau de bord' },
    { to: '/jobs', label: "Offres d'emploi" },
    { to: '/upload', label: 'Importer des CV' },
    { to: '/candidates', label: 'Candidats' },
    { to: '/ranking', label: 'Classement' },
]

export default function Layout() {
    return (
        <div className="flex min-h-screen flex-col">
            <header className="flex flex-wrap items-center gap-x-10 bg-pine px-6 py-2 text-white md:px-8">
                <span className="font-title text-xl font-bold">TalentScan AI</span>
                <nav aria-label="Menu principal" className="flex flex-wrap gap-x-6">
                    {links.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === '/'}
                            className={({ isActive }) =>
                                `py-2.5 ${isActive ? 'font-semibold text-marker' : 'text-mist hover:text-white'}`
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>
            </header>

            {/* La page active s'affiche ici */}
            <Outlet />
        </div>
    )
}