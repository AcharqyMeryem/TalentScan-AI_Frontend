import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api, { errorMessage } from '../api.js'

function Stat({ label, value }) {
    return (
        <div className="border-t border-line py-4">
            <dt className="text-muted">{label}</dt>
            <dd className="font-title text-4xl font-semibold">{value}</dd>
        </div>
    )
}

export default function Dashboard() {
    const [stats, setStats] = useState(null)
    const [error, setError] = useState('')

    // S'exécute à l'ouverture de la page
    useEffect(() => {
        api.get('/dashboard')
            .then((response) => setStats(response.data))
            .catch((err) => setError(errorMessage(err)))
    }, [])

    if (error) {
        return <p role="alert" className="m-8 bg-red-100 p-4 text-red-900">{error}</p>
    }
    if (!stats) {
        return <p className="m-8 text-muted">Chargement...</p>
    }

    const waiting = stats.totalCandidates - stats.analyzedCandidates

    let title = `${waiting} CV en attente d'analyse`
    if (stats.totalCandidates === 0) title = 'Importez vos premiers CV'
    else if (waiting === 0) title = 'Tous les CV sont analysés'

    return (
        <div className="flex flex-1 flex-col md:flex-row">
            <aside className="bg-mist px-6 py-8 md:w-80 md:shrink-0 md:px-8">
                <h1 className="text-3xl font-bold">Tableau de bord</h1>
                <dl className="mt-6">
                    <Stat label="Offres d'emploi" value={stats.totalJobs} />
                    <Stat label="CV importés" value={stats.totalCandidates} />
                    <Stat label="CV analysés" value={stats.analyzedCandidates} />
                    <Stat
                        label="Score moyen sur 100"
                        value={stats.averageScore === null ? '–' : stats.averageScore.toLocaleString('fr-FR')}
                    />
                </dl>
            </aside>

            <main className="flex min-w-0 flex-1 flex-col gap-8 px-6 py-8 md:px-11">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-3xl font-bold">{title}</h2>
                    <Link to="/upload" className="bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">
                        Importer des CV
                    </Link>
                </div>

                <div className="grid gap-12 xl:grid-cols-[3fr_2fr]">
                    <section>
                        <h3 className="mb-4 text-xl font-semibold">Répartition des scores</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={stats.scoreDistribution} margin={{ top: 24 }}>
                                <XAxis dataKey="label" tickLine={false} stroke="#41594f" />
                                <YAxis hide domain={[0, (max) => Math.max(max, 1)]} />
                                <Tooltip cursor={{ fill: '#e3eae5' }} />
                                <Bar dataKey="count" name="Candidats" fill="#17332b" maxBarSize={90}>
                                    <LabelList dataKey="count" position="top" fill="#17332b" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </section>

                    <section>
                        <h3 className="mb-4 text-xl font-semibold">Candidats par offre</h3>
                        {stats.candidatesPerJob.length === 0 ? (
                            <p className="text-muted">Créez une première offre pour commencer.</p>
                        ) : (
                            <ul>
                                {stats.candidatesPerJob.map((job, index) => (
                                    <li key={index} className="flex justify-between gap-4 border-t border-line py-3">
                                        <span>{job.label}</span>
                                        <strong className="font-semibold">{job.count}</strong>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                <p className="mt-auto text-base text-muted">
                    Le score aide à décider. Aucun candidat n'est rejeté automatiquement.
                </p>
            </main>
        </div>
    )
}