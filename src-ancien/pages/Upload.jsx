import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'

export default function Upload() {
    const [jobs, setJobs] = useState(null)
    const [candidates, setCandidates] = useState([])
    const [jobId, setJobId] = useState('')
    const [files, setFiles] = useState([])
    const [inputKey, setInputKey] = useState(0) // change pour vider le champ fichier
    const [results, setResults] = useState([])
    const [uploading, setUploading] = useState(false)
    const [analyzingId, setAnalyzingId] = useState(null)
    const [analysisErrors, setAnalysisErrors] = useState({})
    const [error, setError] = useState('')

    // Charge les offres et les candidats en même temps
    useEffect(() => {
        Promise.all([api.get('/jobs'), api.get('/candidates')])
            .then(([jobsResponse, candidatesResponse]) => {
                setJobs(jobsResponse.data)
                setCandidates(candidatesResponse.data)
                if (jobsResponse.data.length > 0) setJobId(String(jobsResponse.data[0].id))
            })
            .catch((err) => setError(errorMessage(err)))
    }, [])

    async function reloadCandidates() {
        const response = await api.get('/candidates')
        setCandidates(response.data)
    }

    async function upload(event) {
        event.preventDefault()
        setUploading(true)
        setError('')
        setResults([])

        // FormData permet d'envoyer des fichiers ; "files" est le nom attendu par Spring
        const data = new FormData()
        files.forEach((file) => data.append('files', file))

        try {
            const response = await api.post(`/candidates/upload/${jobId}`, data)
            setResults(response.data)
            setFiles([])
            setInputKey(inputKey + 1)
            await reloadCandidates()
        } catch (err) {
            setError(errorMessage(err))
        }
        setUploading(false)
    }

    // Analyse les CV l'un après l'autre pour ménager la limite de Gemini
    async function analyze(list) {
        setError('')
        setAnalysisErrors({})
        for (const candidate of list) {
            setAnalyzingId(candidate.id)
            try {
                await api.post(`/analysis/${candidate.id}`)
            } catch (err) {
                setAnalysisErrors((previous) => ({ ...previous, [candidate.id]: errorMessage(err) }))
            }
            try {
                await reloadCandidates()
            } catch (err) {
                setError(errorMessage(err))
                break
            }
        }
        setAnalyzingId(null)
    }

    if (!jobs) {
        return error
            ? <p role="alert" className="m-8 bg-red-100 p-4 text-red-900">{error}</p>
            : <p className="m-8 text-muted">Chargement...</p>
    }

    if (jobs.length === 0) {
        return (
            <main className="px-6 py-8 md:px-11">
                <h1 className="text-3xl font-bold">Importer des CV</h1>
                <p className="mt-3">
                    Un CV est toujours comparé à une offre. <Link to="/jobs" className="font-semibold underline">Créez une offre</Link> pour commencer.
                </p>
            </main>
        )
    }

    const jobCandidates = candidates.filter((c) => c.jobOfferId === Number(jobId))
    const waiting = jobCandidates.filter((c) => c.status !== 'COMPLETED')
    const busy = uploading || analyzingId !== null

    return (
        <div className="flex flex-1 flex-col md:flex-row">
            <aside className="bg-mist px-6 py-8 md:w-96 md:shrink-0 md:px-8">
                <h1 className="text-3xl font-bold">Importer des CV</h1>
                <form onSubmit={upload} className="mt-6 flex flex-col gap-5">
                    <label className="font-semibold">
                        Offre d'emploi
                        <select
                            value={jobId}
                            disabled={busy}
                            onChange={(event) => { setJobId(event.target.value); setResults([]) }}
                            className="mt-1 w-full border border-muted bg-white px-3 py-2.5 font-normal"
                        >
                            {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
                        </select>
                    </label>

                    <label className="font-semibold">
                        CV au format PDF, 5 Mo maximum
                        <input
                            key={inputKey}
                            type="file"
                            accept="application/pdf"
                            multiple
                            disabled={busy}
                            onChange={(event) => setFiles([...event.target.files])}
                            className="mt-1 w-full border border-dashed border-muted bg-white p-3 text-base font-normal file:mr-3 file:border-0 file:bg-mist file:px-3 file:py-2 file:font-semibold"
                        />
                    </label>

                    <button disabled={busy || files.length === 0} className="bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">
                        {uploading ? 'Import en cours...' : files.length > 1 ? `Importer ${files.length} CV` : 'Importer le CV'}
                    </button>
                </form>
                <p className="mt-5 text-base text-muted">
                    L'analyse envoie le texte du CV à Google Gemini. Utilisez des CV fictifs pour vos essais.
                </p>
            </aside>

            <main className="flex min-w-0 flex-1 flex-col gap-8 px-6 py-8 md:px-11">
                {error && <p role="alert" className="bg-red-100 p-4 text-red-900">{error}</p>}

                {results.length > 0 && (
                    <section>
                        <h2 className="mb-3 text-xl font-semibold">Résultat de l'import</h2>
                        <ul>
                            {results.map((result, index) => (
                                <li key={index} className="flex flex-wrap justify-between gap-x-6 border-t border-line py-3">
                                    <span className="break-all">{result.fileName}</span>
                                    <span className={result.success ? 'font-semibold' : 'font-semibold text-red-800'}>{result.message}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <section>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                        <h2 className="text-3xl font-bold">
                            {waiting.length === 0 ? 'Aucun CV à analyser' : `${waiting.length} CV à analyser`}
                        </h2>
                        {waiting.length > 0 && (
                            <button onClick={() => analyze(waiting)} disabled={busy} className="bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">
                                {analyzingId !== null ? 'Analyse en cours...' : 'Tout analyser'}
                            </button>
                        )}
                    </div>

                    <ul>
                        {waiting.map((candidate) => (
                            <li key={candidate.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-3">
                                <div>
                                    <strong className="font-semibold break-all">{candidate.cvFileName}</strong>
                                    {(analysisErrors[candidate.id] || candidate.status === 'FAILED') && (
                                        <p className="text-base text-red-800">
                                            {analysisErrors[candidate.id] ?? 'La dernière analyse a échoué.'}
                                        </p>
                                    )}
                                </div>
                                {analyzingId === candidate.id ? (
                                    <span role="status" className="bg-marker px-3 py-2 font-semibold">Lecture du CV...</span>
                                ) : (
                                    <button onClick={() => analyze([candidate])} disabled={busy} className="border border-pine px-4 py-2 font-semibold hover:bg-mist">
                                        Analyser
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>

                    {jobCandidates.length > waiting.length && (
                        <p className="mt-6">
                            {jobCandidates.length - waiting.length} CV déjà analysé(s) pour cette offre.{' '}
                            <Link to="/ranking" className="font-semibold underline">Voir le classement</Link>
                        </p>
                    )}
                </section>
            </main>
        </div>
    )
}