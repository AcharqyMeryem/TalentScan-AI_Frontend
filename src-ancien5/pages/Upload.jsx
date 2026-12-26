import { CircleAlert, CircleCheck, FileText, FileUp, LoaderCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import api, { errorMessage } from '../api.js'
import PageTitle from '../components/PageTitle.jsx'
import ReportDialog from '../components/ReportDialog.jsx'

const MAX_SIZE = 5 * 1024 * 1024 // 5 Mo, comme le backend

// Texte affiché selon l'avancement d'un CV ; en cas d'erreur, on affiche le message du backend
const stateLabels = {
  waiting: 'En attente',
  reading: 'Lecture du CV en cours',
  done: 'Analyse terminée',
}

function Step({ number, title }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid size-8 place-items-center rounded-full bg-ink font-bold text-white">{number}</span>
      <h2>{title}</h2>
    </div>
  )
}

export default function Upload() {
  const [params] = useSearchParams() // /upload?offre=1 choisit déjà l'offre
  const wantedId = Number(params.get('offre'))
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
        const wanted = jobsResponse.data.find((item) => item.id === wantedId)
        setJobId((wanted ?? jobsResponse.data[0])?.id ?? null)
      })
      .catch((err) => setError(errorMessage(err)))
  }, [wantedId])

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

  const title = <PageTitle title="Importer des CV" text="L'IA lit chaque CV, puis Java le compare à l'offre choisie." />

  if (jobs.length === 0) {
    return (
      <>
        {title}
        <section className="section">
          <p>Un CV est toujours comparé à une offre. Commencez par en créer une.</p>
          <Link to="/jobs" className="btn-main mt-4">Créer une offre</Link>
        </section>
      </>
    )
  }

  const job = jobs.find((item) => item.id === jobId)
  // CV importés plus tôt mais jamais analysés
  const pending = candidates
    .filter((c) => c.jobOfferId === jobId && c.status !== 'COMPLETED' && !rows.some((row) => row.id === c.id))
    .map((c) => ({ key: c.id, id: c.id, name: c.cvFileName, state: 'waiting' }))

  const finished = rows.filter((row) => row.state !== 'waiting' && row.state !== 'reading').length

  return (
    <>
      {title}

      <div className="grid grid-cols-1 items-start gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div className="flex min-w-0 flex-col gap-8">
          <section className="section">
            <Step number="1" title="Pour quelle offre ?" />
            <div className="flex flex-wrap gap-2">
              {jobs.map((item) => (
                <button
                  key={item.id}
                  disabled={busy}
                  aria-pressed={item.id === jobId}
                  onClick={() => { setJobId(item.id); setRows([]) }}
                  className="tab"
                >
                  {item.title}
                </button>
              ))}
            </div>
          </section>

          <section className="section">
            <Step number="2" title="Déposez les CV" />
            <label
              onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => { event.preventDefault(); setDragging(false); if (!busy) addFiles(event.dataTransfer.files) }}
              className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:border-rouge ${dragging ? 'border-rouge bg-[#fff3f3]' : 'border-ink hover:bg-soft'}`}
            >
              <FileUp size={42} className="text-rouge" />
              <strong className="mt-3 text-lg">Glissez vos fichiers ici ou cliquez pour les choisir</strong>
              <span className="text-muted">PDF, 5 Mo maximum par CV</span>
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
              <ul className="mt-3">
                {files.map((file, index) => (
                  <li key={index} className="flex items-center gap-3 border-b border-line py-1">
                    <FileText size={20} className="shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{file.name}</span>
                    <button
                      onClick={() => setFiles(files.filter((_, i) => i !== index))}
                      disabled={busy}
                      aria-label={`Retirer ${file.name}`}
                      className="grid size-11 place-items-center rounded-md hover:bg-soft"
                    >
                      <X size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {error && <p role="alert" className="alert mt-4">{error}</p>}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-sm text-sm text-muted">Le texte des CV est envoyé à Google Gemini. Utilisez des CV fictifs pour vos essais.</p>
              <button onClick={importAndAnalyze} disabled={busy || files.length === 0} className="btn-main">
                {busy ? 'Traitement en cours...' : files.length > 1 ? `Importer et analyser ${files.length} CV` : 'Importer et analyser'}
              </button>
            </div>
          </section>
        </div>

        <section className="panel" aria-live="polite">
          <div className="flex items-center justify-between gap-3">
            <h2>Résultats</h2>
            {rows.length > 0 && <span>{finished} sur {rows.length}</span>}
          </div>

          {rows.length > 0 && (
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#3a3a3a]">
              <div className="h-full bg-rouge-vif transition-[width] duration-500" style={{ width: `${(finished / rows.length) * 100}%` }} />
            </div>
          )}
          {rows.length === 0 && pending.length === 0 && (
            <p className="mt-3 text-pale">Le score de chaque CV s'affichera ici pendant l'analyse.</p>
          )}

          <ul className="mt-4">
            {rows.map((row) => (
              <li key={row.key} className="flex min-h-18 flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#3a3a3a] py-3">
                {row.state === 'done' && <CircleCheck />}
                {row.state === 'waiting' && <FileText className="text-pale" />}
                {row.state === 'reading' && <LoaderCircle className="text-rouge-vif motion-safe:animate-spin" />}
                {(row.state === 'refused' || row.state === 'failed') && <CircleAlert className="text-rouge-vif" />}

                <div className="min-w-0 flex-1 basis-32">
                  <strong className="block truncate">{row.name}</strong>
                  <span className="text-pale">{stateLabels[row.state] ?? row.message}</span>
                </div>

                {row.state === 'done' && (
                  <>
                    <strong className="text-3xl leading-none font-extrabold">{row.score}</strong>
                    <button onClick={() => setOpened(row)} className="btn-night">Rapport</button>
                  </>
                )}
                {row.state === 'failed' && (
                  <button onClick={() => analyzeList([row])} disabled={busy} className="btn-night">Réessayer</button>
                )}
              </li>
            ))}
          </ul>

          {pending.length > 0 && !busy && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#3a3a3a] pt-4">
              <span>{pending.length > 1 ? `${pending.length} CV déjà importés à analyser` : '1 CV déjà importé à analyser'}</span>
              <button onClick={() => analyzeList(pending)} className="btn-main">Analyser maintenant</button>
            </div>
          )}
        </section>
      </div>

      {opened && <ReportDialog candidateId={opened.id} jobTitle={job.title} onClose={() => setOpened(null)} />}
    </>
  )
}
