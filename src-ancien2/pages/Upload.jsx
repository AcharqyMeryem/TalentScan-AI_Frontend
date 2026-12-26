import { CircleAlert, CircleCheck, FileText, FileUp, LoaderCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import ReportDialog from '../components/ReportDialog.jsx'

const MAX_SIZE = 5 * 1024 * 1024 // 5 Mo, comme le backend

export default function Upload() {
  const [jobs, setJobs] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [jobId, setJobId] = useState(null)
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const [rows, setRows] = useState([]) // avancement de chaque CV
  const [busy, setBusy] = useState(false)
  const [opened, setOpened] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/candidates')])
      .then(([jobsResponse, candidatesResponse]) => {
        setJobs(jobsResponse.data)
        setCandidates(candidatesResponse.data)
        setJobId(jobsResponse.data[0]?.id ?? null)
      })
      .catch((err) => setError(errorMessage(err)))
  }, [])

  function addFiles(list) {
    const added = [...list]
    const tooBig = added.filter((file) => file.size > MAX_SIZE)
    setError(tooBig.length > 0 ? `Fichier de plus de 5 Mo ignoré : ${tooBig.map((file) => file.name).join(', ')}` : '')
    setFiles((current) => [...current, ...added.filter((file) => file.size <= MAX_SIZE)])
  }

  function updateRow(key, change) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)))
  }

  // Analyse les CV l'un après l'autre pour ménager la limite de Gemini
  async function analyze(list) {
    for (const row of list) {
      updateRow(row.key, { state: 'reading' })
      try {
        const response = await api.post(`/analysis/${row.id}`)
        updateRow(row.key, {
          state: 'done',
          name: response.data.analysis.fullName ?? row.name,
          score: response.data.match.score,
        })
      } catch (err) {
        updateRow(row.key, { state: 'failed', message: errorMessage(err) })
      }
    }
    // Met à jour la liste des CV encore en attente
    try {
      setCandidates((await api.get('/candidates')).data)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function importAndAnalyze() {
    setBusy(true)
    setError('')

    // FormData permet d'envoyer des fichiers ; "files" est le nom attendu par Spring
    const data = new FormData()
    files.forEach((file) => data.append('files', file))

    try {
      const response = await api.post(`/candidates/upload/${jobId}`, data)
      const newRows = response.data.map((result, index) => ({
        key: result.candidateId ?? `refused-${index}`,
        id: result.candidateId,
        name: result.fileName,
        state: result.success ? 'waiting' : 'refused',
        message: result.message,
      }))
      setRows(newRows)
      setFiles([])
      await analyze(newRows.filter((row) => row.state === 'waiting'))
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
  }

  async function analyzeList(list) {
    setBusy(true)
    setError('')
    setRows((current) => {
      const others = current.filter((row) => !list.some((item) => item.key === row.key))
      return [...others, ...list]
    })
    await analyze(list)
    setBusy(false)
  }

  if (!jobs) return error ? <p role="alert" className="alert">{error}</p> : <p className="text-muted">Chargement...</p>

  const title = <h1 className="text-center text-3xl font-bold">Importer des CV</h1>

  if (jobs.length === 0) {
    return (
      <>
        {title}
        <div className="card mx-auto mt-6 max-w-xl text-center">
          <p>Un CV est toujours comparé à une offre.</p>
          <Link to="/jobs" className="btn-main mt-4">Créer une offre</Link>
        </div>
      </>
    )
  }

  const job = jobs.find((item) => item.id === jobId)
  // CV importés plus tôt mais jamais analysés
  const pending = candidates
    .filter((c) => c.jobOfferId === jobId && c.status !== 'COMPLETED' && !rows.some((row) => row.id === c.id))
    .map((c) => ({ key: c.id, id: c.id, name: c.cvFileName, state: 'waiting' }))

  return (
    <div className="mx-auto max-w-3xl">
      {title}

      <section className="card mt-6">
        <h2 className="text-xl font-semibold"><span className="text-wine">1.</span> Pour quelle offre ?</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {jobs.map((item) => (
            <button
              key={item.id}
              disabled={busy}
              aria-pressed={item.id === jobId}
              onClick={() => { setJobId(item.id); setRows([]) }}
              className={`rounded-full border px-5 py-2.5 ${item.id === jobId ? 'border-wine bg-wine font-semibold text-white' : 'border-line bg-white hover:border-wine'}`}
            >
              {item.title}
            </button>
          ))}
        </div>
      </section>

      <section className="card mt-4">
        <h2 className="text-xl font-semibold"><span className="text-wine">2.</span> Déposez les CV</h2>
        <label
          onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => { event.preventDefault(); setDragging(false); if (!busy) addFiles(event.dataTransfer.files) }}
          className={`mt-4 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:border-wine ${dragging ? 'border-wine bg-rose' : 'border-[#cfaeb7] bg-ground hover:bg-rose'}`}
        >
          <FileUp size={40} strokeWidth={1.5} className="text-wine" />
          <strong className="mt-3 font-semibold">Glissez vos fichiers ici ou cliquez pour les choisir</strong>
          <span className="text-base text-muted">PDF, 5 Mo maximum par CV</span>
          <input
            type="file"
            accept="application/pdf"
            multiple
            disabled={busy}
            onChange={(event) => { addFiles(event.target.files); event.target.value = '' }}
            className="sr-only"
          />
        </label>

        {files.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {files.map((file, index) => (
              <li key={index} className="flex items-center gap-3 rounded-lg bg-ground py-1.5 pr-1.5 pl-3">
                <FileText size={20} className="shrink-0 text-wine" />
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <button
                  onClick={() => setFiles(files.filter((_, i) => i !== index))}
                  disabled={busy}
                  aria-label={`Retirer ${file.name}`}
                  className="rounded-lg p-2 text-muted hover:bg-rose"
                >
                  <X size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {error && <p role="alert" className="alert mt-4">{error}</p>}

        <div className="mt-5 text-center">
          <button onClick={importAndAnalyze} disabled={busy || files.length === 0} className="btn-main px-7 py-3">
            {busy ? 'Traitement en cours...' : files.length > 1 ? `Importer et analyser ${files.length} CV` : 'Importer et analyser'}
          </button>
          <p className="mt-3 text-base text-muted">Le texte des CV est envoyé à Google Gemini. Utilisez des CV fictifs pour vos essais.</p>
        </div>
      </section>

      {pending.length > 0 && !busy && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-marker p-5">
          <span>{pending.length} CV déjà importé(s) attend(ent) une analyse.</span>
          <button onClick={() => analyzeList(pending)} className="btn-main">Analyser maintenant</button>
        </div>
      )}

      {rows.length > 0 && (
        <section className="card mt-4" aria-live="polite">
          <h2 className="text-xl font-semibold"><span className="text-wine">3.</span> Résultats</h2>
          <ul className="mt-3">
            {rows.map((row) => (
              <li key={row.key} className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-1 border-t border-line py-2 first:border-0">
                {row.state === 'done' && <CircleCheck className="text-green-800" />}
                {row.state === 'waiting' && <FileText className="text-muted" />}
                {row.state === 'reading' && <LoaderCircle className="text-wine motion-safe:animate-spin" />}
                {(row.state === 'refused' || row.state === 'failed') && <CircleAlert className="text-red-800" />}

                <div className="min-w-0 flex-1">
                  <strong className="block truncate font-semibold">{row.name}</strong>
                  {row.state === 'waiting' && <span className="text-base text-muted">En attente</span>}
                  {row.state === 'reading' && <span className="text-base text-wine">Lecture du CV en cours</span>}
                  {(row.state === 'refused' || row.state === 'failed') && <span className="text-base text-red-800">{row.message}</span>}
                </div>

                {row.state === 'done' && (
                  <>
                    <span><strong className="font-title text-2xl font-bold text-wine">{row.score}</strong> / 100</span>
                    <button onClick={() => setOpened(row)} className="btn-soft">Rapport</button>
                  </>
                )}
                {row.state === 'failed' && (
                  <button onClick={() => analyzeList([row])} disabled={busy} className="btn-soft">Réessayer</button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {opened && <ReportDialog candidateId={opened.id} jobTitle={job.title} onClose={() => setOpened(null)} />}
    </div>
  )
}
