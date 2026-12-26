import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'
import JobForm from '../components/JobForm.jsx'

export default function Jobs() {
    const [jobs, setJobs] = useState(null)
    const [selectedId, setSelectedId] = useState(null) // null = nouvelle offre
    const [notice, setNotice] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        api.get('/jobs')
            .then((response) => setJobs(response.data))
            .catch((err) => setError(errorMessage(err)))
    }, [])

    if (error) {
        return <p role="alert" className="m-8 bg-red-100 p-4 text-red-900">{error}</p>
    }
    if (!jobs) {
        return <p className="m-8 text-muted">Chargement...</p>
    }

    const selected = jobs.find((job) => job.id === selectedId)

    function open(id) {
        setSelectedId(id)
        setNotice('')
    }

    function handleSaved(saved) {
        if (selected) {
            setJobs(jobs.map((job) => (job.id === saved.id ? saved : job)))
            setNotice('Modifications enregistrées.')
        } else {
            setJobs([saved, ...jobs])
            setNotice('Offre créée. Vous pouvez maintenant importer des CV.')
        }
        setSelectedId(saved.id)
    }

    function handleDeleted(id) {
        setJobs(jobs.filter((job) => job.id !== id))
        setSelectedId(null)
        setNotice('Offre supprimée.')
    }

    return (
        <div className="flex flex-1 flex-col md:flex-row">
            <aside className="bg-mist px-6 py-8 md:w-96 md:shrink-0 md:px-8">
                <h1 className="text-3xl font-bold">Offres d'emploi</h1>
                <button onClick={() => open(null)} className="mt-5 w-full bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">
                    Nouvelle offre
                </button>

                {jobs.length === 0 && <p className="mt-6 text-muted">Aucune offre pour le moment.</p>}

                <ul className="mt-6">
                    {jobs.map((job) => (
                        <li key={job.id}>
                            <button
                                onClick={() => open(job.id)}
                                aria-current={job.id === selectedId}
                                className={`w-full px-4 py-3.5 text-left ${job.id === selectedId ? 'bg-white' : 'hover:bg-white/50'}`}
                            >
                                <strong className="block font-semibold">{job.title}</strong>
                                <span className="text-base text-muted">{job.requiredSkills.join(', ')}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </aside>

            <main className="min-w-0 flex-1 px-6 py-8 md:px-11">
                <h2 className="mb-6 text-3xl font-bold">{selected ? selected.title : 'Nouvelle offre'}</h2>
                {notice && <p role="status" className="mb-6 max-w-3xl bg-marker p-4">{notice}</p>}

                {/* key : recrée le formulaire quand on change d'offre */}
                <JobForm key={selected?.id ?? 'new'} job={selected} onSaved={handleSaved} onDeleted={handleDeleted} />
            </main>
        </div>
    )
}