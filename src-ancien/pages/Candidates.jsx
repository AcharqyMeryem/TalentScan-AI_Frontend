import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'

const statusLabels = {
    PENDING: 'En attente',
    COMPLETED: 'Analysé',
    FAILED: 'Échec',
}

const selectClass = 'mt-1 block w-full border border-muted bg-white px-3 py-2.5 font-normal'

export default function Candidates() {
    const [candidates, setCandidates] = useState(null)
    const [jobFilter, setJobFilter] = useState('')
    const [minScore, setMinScore] = useState('')
    const [sort, setSort] = useState('score')
    const [error, setError] = useState('')

    useEffect(() => {
        api.get('/candidates')
            .then((response) => setCandidates(response.data))
            .catch((err) => setError(errorMessage(err)))
    }, [])

    async function remove(candidate) {
        const name = candidate.fullName ?? candidate.cvFileName
        if (!window.confirm(`Supprimer ${name}, son CV et son analyse ?`)) return

        setError('')
        try {
            await api.delete(`/candidates/${candidate.id}`)
            setCandidates(candidates.filter((item) => item.id !== candidate.id))
        } catch (err) {
            setError(errorMessage(err))
        }
    }

    if (!candidates) {
        return error
            ? <p role="alert" className="m-8 bg-red-100 p-4 text-red-900">{error}</p>
            : <p className="m-8 text-muted">Chargement...</p>
    }

    // Une seule ligne par offre, même si elle a plusieurs candidats
    const jobs = [...new Map(candidates.map((c) => [c.jobOfferId, c.jobTitle]))]

    const visible = candidates
        .filter((c) => !jobFilter || c.jobOfferId === Number(jobFilter))
        .filter((c) => !minScore || (c.score !== null && c.score >= Number(minScore)))
        .sort((a, b) => sort === 'score'
            ? (b.score ?? -1) - (a.score ?? -1)
            : b.createdAt.localeCompare(a.createdAt))

    return (
        <main className="flex-1 px-6 py-8 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold">Candidats</h1>
                <Link to="/upload" className="bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">Importer des CV</Link>
            </div>

            <div className="mt-6 grid gap-4 bg-mist p-5 sm:grid-cols-3">
                <label className="font-semibold">
                    Offre
                    <select value={jobFilter} onChange={(event) => setJobFilter(event.target.value)} className={selectClass}>
                        <option value="">Toutes les offres</option>
                        {jobs.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
                    </select>
                </label>
                <label className="font-semibold">
                    Score
                    <select value={minScore} onChange={(event) => setMinScore(event.target.value)} className={selectClass}>
                        <option value="">Tous les scores</option>
                        <option value="25">25 et plus</option>
                        <option value="50">50 et plus</option>
                        <option value="75">75 et plus</option>
                    </select>
                </label>
                <label className="font-semibold">
                    Trier par
                    <select value={sort} onChange={(event) => setSort(event.target.value)} className={selectClass}>
                        <option value="score">Meilleur score</option>
                        <option value="date">Import le plus récent</option>
                    </select>
                </label>
            </div>

            {error && <p role="alert" className="mt-6 bg-red-100 p-4 text-red-900">{error}</p>}

            <p role="status" className="mt-6 text-muted">{visible.length} candidat(s) affiché(s) sur {candidates.length}</p>

            {visible.length > 0 && (
                <div className="mt-2 overflow-x-auto">
                    <table className="w-full min-w-4xl text-left">
                        <thead className="text-base text-muted">
                        <tr>
                            <th className="py-2 pr-4 font-normal">Score</th>
                            <th className="py-2 pr-4 font-normal">Candidat</th>
                            <th className="py-2 pr-4 font-normal">Offre</th>
                            <th className="py-2 pr-4 font-normal">Compétences démontrées</th>
                            <th className="py-2 pr-4 font-normal">Analyse</th>
                            <th className="py-2 font-normal">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {visible.map((candidate) => (
                            <tr key={candidate.id} className="border-t border-line">
                                <td className="py-3 pr-4 font-title text-2xl font-semibold">{candidate.score ?? '–'}</td>
                                <td className="py-3 pr-4">
                                    <strong className="font-semibold">{candidate.fullName ?? candidate.cvFileName}</strong>
                                    {candidate.fullName && <span className="block text-base text-muted">{candidate.cvFileName}</span>}
                                </td>
                                <td className="py-3 pr-4">{candidate.jobTitle}</td>
                                <td className="py-3 pr-4">{candidate.matchedSkills.join(', ') || '–'}</td>
                                <td className="py-3 pr-4">
                    <span className={`px-2 py-1 text-base ${candidate.status === 'COMPLETED' ? 'bg-mist' : candidate.status === 'FAILED' ? 'bg-red-100 text-red-900' : 'bg-marker'}`}>
                      {statusLabels[candidate.status]}
                    </span>
                                </td>
                                <td className="py-3 whitespace-nowrap">
                                    <Link to={candidate.score === null ? '/upload' : `/candidates/${candidate.id}`} className="mr-5 font-semibold underline">
                                        {candidate.score === null ? 'Analyser' : 'Rapport'}
                                    </Link>
                                    <button onClick={() => remove(candidate)} className="font-semibold text-red-800 underline">Supprimer</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    )
}