import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import CandidateReport from '../components/CandidateReport.jsx'

export default function Ranking() {
    const [jobs, setJobs] = useState(null)
    const [jobId, setJobId] = useState('')
    const [ranking, setRanking] = useState(null)
    const [selectedId, setSelectedId] = useState(null)
    const [error, setError] = useState('')

    // 1. Charge les offres
    useEffect(() => {
        api.get('/jobs')
            .then((response) => {
                setJobs(response.data)
                if (response.data.length > 0) setJobId(String(response.data[0].id))
            })
            .catch((err) => setError(errorMessage(err)))
    }, [])

    // 2. Charge le classement à chaque changement d'offre
    useEffect(() => {
        if (!jobId) return
        let ignore = false
        api.get(`/jobs/${jobId}/ranking`)
            .then((response) => {
                if (ignore) return
                setRanking(response.data)
                const first = response.data.find((entry) => entry.score !== null)
                setSelectedId(first?.candidateId ?? null)
            })
            .catch((err) => { if (!ignore) setError(errorMessage(err)) })
        return () => { ignore = true }
    }, [jobId])

    function changeJob(event) {
        setRanking(null)
        setSelectedId(null)
        setJobId(event.target.value)
    }

    if (error) {
        return <p role="alert" className="m-8 bg-red-100 p-4 text-red-900">{error}</p>
    }
    if (!jobs) {
        return <p className="m-8 text-muted">Chargement...</p>
    }
    if (jobs.length === 0) {
        return (
            <main className="px-6 py-8 md:px-11">
                <h1 className="text-3xl font-bold">Classement</h1>
                <p className="mt-3"><Link to="/jobs" className="font-semibold underline">Créez une offre</Link> pour commencer.</p>
            </main>
        )
    }

    const analyzed = ranking?.filter((entry) => entry.score !== null) ?? []
    const jobTitle = jobs.find((job) => String(job.id) === jobId)?.title
    const waitingCount = (ranking?.length ?? 0) - analyzed.length

    return (
        <div className="flex flex-1 flex-col md:flex-row">
            <aside className="bg-mist px-6 py-8 md:w-96 md:shrink-0 md:px-8">
                <h1 className="text-3xl font-bold">Classement</h1>
                <label className="mt-5 block font-semibold">
                    Offre d'emploi
                    <select value={jobId} onChange={changeJob} className="mt-1 w-full border border-muted bg-white px-3 py-2.5 font-normal">
                        {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
                    </select>
                </label>

                {!ranking && <p className="mt-6 text-muted">Chargement...</p>}

                <ol className="mt-6">
                    {analyzed.map((entry) => (
                        <li key={entry.candidateId}>
                            <button
                                onClick={() => setSelectedId(entry.candidateId)}
                                aria-current={entry.candidateId === selectedId}
                                className={`flex w-full items-center gap-4 px-4 py-3.5 text-left ${entry.candidateId === selectedId ? 'bg-white' : 'hover:bg-white/50'}`}
                            >
                                <span className="w-12 shrink-0 font-title text-3xl font-semibold">{entry.score}</span>
                                <span className="min-w-0">
                  <strong className="block font-semibold">{entry.fullName ?? entry.cvFileName}</strong>
                  <span className="text-base text-muted">
                    {entry.matchedSkills.join(', ') || 'Aucune compétence démontrée'}
                  </span>
                </span>
                            </button>
                        </li>
                    ))}
                </ol>

                {waitingCount > 0 && (
                    <p className="mt-6">
                        {waitingCount} CV en attente. <Link to="/upload" className="font-semibold underline">Analyser</Link>
                    </p>
                )}
                <p className="mt-6 text-base text-muted">
                    Le score aide à décider. Aucun candidat n'est rejeté automatiquement.
                </p>
            </aside>

            <main className="min-w-0 flex-1 px-6 py-8 md:px-11">
                {selectedId && <CandidateReport key={selectedId} candidateId={selectedId} jobTitle={jobTitle} />}
                {ranking && !selectedId && (
                    <>
                        <h2 className="text-3xl font-bold">Aucun candidat analysé</h2>
                        <p className="mt-2"><Link to="/upload" className="font-semibold underline">Importez et analysez des CV</Link> pour voir le classement.</p>
                    </>
                )}
            </main>
        </div>
    )
}