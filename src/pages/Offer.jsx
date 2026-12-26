import { ChartNoAxesGantt, Download, FileUp, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import api, { errorMessage } from '../api.js'
import CandidateList from '../components/CandidateList.jsx'
import CvSheet from '../components/CvSheet.jsx'
import ImportDialog from '../components/ImportDialog.jsx'
import InterviewPanel from '../components/InterviewPanel.jsx'
import QuestionsPanel from '../components/QuestionsPanel.jsx'
import ScorePanel from '../components/ScorePanel.jsx'
import ScoreRace from '../components/ScoreRace.jsx'
import { downloadReport } from '../pdf.js'

const tabs = [['score', 'Score'], ['questions', 'Questions'], ['interview', 'Entretien']]

// key : repart de zéro quand on passe d'une offre à une autre
export default function Offer() {
  const { id } = useParams()
  return <Workspace key={id} jobId={Number(id)} />
}

// L'espace de travail d'une offre : la liste à gauche, le CV au centre, le score à droite
function Workspace({ jobId }) {
  const [params] = useSearchParams() // ?candidat=4&onglet=entretien
  const [job, setJob] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [interviews, setInterviews] = useState([])
  const [selectedId, setSelectedId] = useState(Number(params.get('candidat')) || null)
  const [tab, setTab] = useState(params.get('onglet') === 'entretien' ? 'interview' : 'score')
  const [report, setReport] = useState(null) // analyse du candidat choisi
  const [comparing, setComparing] = useState(false)
  const [importing, setImporting] = useState(false)
  const [queue, setQueue] = useState([]) // CV à lire ; le premier est en cours de lecture
  const [failures, setFailures] = useState({}) // id du candidat -> message d'erreur
  const [error, setError] = useState('')
  const alive = useRef(true) // devient false quand on quitte la page

  useEffect(() => {
    alive.current = true
    Promise.all([api.get(`/jobs/${jobId}`), api.get('/candidates'), api.get('/video-interviews')])
      .then(([jobResponse, candidatesResponse, interviewsResponse]) => {
        setJob(jobResponse.data)
        setCandidates(candidatesResponse.data)
        setInterviews(interviewsResponse.data)
      })
      .catch((err) => setError(errorMessage(err)))
    return () => { alive.current = false }
  }, [jobId])

  // Les candidats de cette offre, du meilleur score au plus faible ; les CV non analysés à la fin
  const ranked = useMemo(() => candidates
    .filter((candidate) => candidate.jobOfferId === jobId)
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1)), [candidates, jobId])
  const analyzed = useMemo(() => ranked.filter((candidate) => candidate.score !== null), [ranked])
  const waiting = ranked.filter((candidate) => candidate.score === null)

  const selected = ranked.find((candidate) => candidate.id === selectedId) ?? ranked[0]
  const reportId = selected && selected.score !== null ? selected.id : null

  // Charge le rapport du candidat choisi
  useEffect(() => {
    if (!reportId) return
    let ignore = false
    api.get(`/analysis/${reportId}`)
      .then((response) => { if (!ignore) setReport(response.data) })
      .catch((err) => { if (!ignore) setError(errorMessage(err)) })
    return () => { ignore = true }
  }, [reportId])

  const currentReport = report?.candidateId === reportId ? report : null

  function select(id) {
    setSelectedId(id)
    setError('')
  }

  // Analyse les CV l'un après l'autre pour ménager la limite de Gemini
  async function analyze(ids) {
    setQueue(ids)
    for (const id of ids) {
      if (!alive.current) return
      setFailures((current) => ({ ...current, [id]: undefined }))
      try {
        await api.post(`/analysis/${id}`)
      } catch (err) {
        setFailures((current) => ({ ...current, [id]: errorMessage(err) }))
      }
      try {
        setCandidates((await api.get('/candidates')).data)
      } catch (err) {
        setError(errorMessage(err))
      }
      setQueue((current) => current.slice(1))
    }
  }

  async function importFiles(files) {
    // FormData permet d'envoyer des fichiers ; "files" est le nom attendu par Spring
    const data = new FormData()
    files.forEach((file) => data.append('files', file))
    const results = (await api.post(`/candidates/upload/${jobId}`, data)).data
    setCandidates((await api.get('/candidates')).data)
    setImporting(false)
    setComparing(false)

    const refused = results.filter((result) => !result.success)
    setError(refused.map((result) => `${result.fileName} : ${result.message}`).join('\n'))

    const ids = results.filter((result) => result.success).map((result) => result.candidateId)
    if (ids.length > 0) {
      setSelectedId(ids[0])
      setTab('score')
      analyze(ids)
    }
  }

  async function remove() {
    if (!window.confirm(`Supprimer ${selected.fullName ?? selected.cvFileName}, son CV et son analyse ?`)) return
    setError('')
    try {
      await api.delete(`/candidates/${selected.id}`)
      setCandidates(candidates.filter((candidate) => candidate.id !== selected.id))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function download() {
    setError('')
    try {
      await downloadReport(currentReport, job.title)
    } catch {
      setError("Le PDF n'a pas pu être créé.")
    }
  }

  async function reloadInterviews() {
    try {
      setInterviews((await api.get('/video-interviews')).data)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  // Petite phrase affichée sous le nom, dans la liste
  function statusOf(candidate) {
    if (candidate.id === queue[0]) return 'Lecture en cours'
    if (queue.includes(candidate.id)) return 'En attente de lecture'
    if (candidate.score === null) return candidate.status === 'FAILED' ? 'Analyse échouée' : 'À analyser'
    const interview = interviews.find((item) => item.candidateId === candidate.id)
    if (interview) return interview.status === 'DECLINED' ? 'Entretien refusé' : 'Entretien prévu'
    return candidate.matchedSkills.join(', ') || 'Aucune compétence démontrée'
  }

  if (!job) return error ? <p role="alert" className="alert">{error}</p> : <p className="text-muted">Chargement...</p>

  const reading = selected?.id === queue[0]

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1>{job.title}</h1>
          <p className="text-muted">
            {ranked.length > 1 ? `${ranked.length} candidats, du plus proche au plus éloigné de l'offre` : ranked.length === 1 ? '1 candidat' : 'Aucun candidat pour le moment'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/offres/${jobId}/modifier`} className="btn-soft"><Pencil size={17} />Modifier l'offre</Link>
          {analyzed.length > 1 && (
            <button onClick={() => setComparing(!comparing)} className={comparing ? 'btn-soft' : 'btn-main'}>
              <ChartNoAxesGantt size={18} />{comparing ? 'Revenir aux CV' : 'Comparer les scores'}
            </button>
          )}
        </div>
      </div>

      {error && <p role="alert" className="alert mt-5 whitespace-pre-line">{error}</p>}

      {ranked.length === 0 && (
        <section className="stage mt-6 rounded-3xl p-5">
          <div className="sheet mx-auto flex max-w-xl flex-col items-center rounded-lg rounded-tr-3xl bg-white px-6 py-14 text-center">
            <FileUp size={46} className="text-bleu" />
            <h2 className="mt-4">Ajoutez les premiers CV</h2>
            <p className="mt-1 text-muted">L'IA les lit, puis chaque candidat reçoit un score expliqué.</p>
            <button onClick={() => setImporting(true)} className="btn-main mt-6">Ajouter des CV</button>
          </div>
        </section>
      )}

      {ranked.length > 0 && comparing && (
        <ScoreRace candidates={analyzed} onOpen={(id) => { select(id); setTab('score'); setComparing(false) }} />
      )}

      {ranked.length > 0 && !comparing && (
        <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[18rem_minmax(0,1fr)_22rem]">
          <CandidateList
            candidates={ranked}
            selectedId={selected.id}
            statusOf={statusOf}
            waiting={waiting.length}
            busy={queue.length > 0}
            onSelect={select}
            onAnalyzeAll={() => { select(waiting[0].id); analyze(waiting.map((candidate) => candidate.id)) }}
            onImport={() => setImporting(true)}
          />

          <div className="min-w-0">
            <CvSheet key={selected.id} candidate={selected} report={currentReport} reading={reading} />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {currentReport && <button onClick={download} className="btn-soft"><Download size={18} />Télécharger le PDF</button>}
              <button onClick={remove} disabled={queue.includes(selected.id)} className="btn-soft"><Trash2 size={18} />Supprimer</button>
            </div>
          </div>

          <section aria-label="Évaluation" className="glass min-w-0 p-5">
            {selected.score === null && (
              <>
                <h2>{reading ? "L'IA lit ce CV" : queue.includes(selected.id) ? 'Bientôt lu' : 'CV en attente'}</h2>
                <p role="status" className="mt-2 text-muted">
                  {reading ? 'Elle relève les preuves, puis Java calcule le score.' : 'La lecture donne le score et les preuves.'}
                </p>
                {failures[selected.id] && !queue.includes(selected.id) && <p role="alert" className="alert mt-4">{failures[selected.id]}</p>}
                {queue.length === 0 && (
                  <button onClick={() => analyze([selected.id])} className="btn-main mt-5 w-full">
                    {selected.status === 'FAILED' ? 'Réessayer' : 'Analyser ce CV'}
                  </button>
                )}
              </>
            )}

            {selected.score !== null && !currentReport && <p className="text-muted">Chargement...</p>}

            {currentReport && (
              <>
                <div className="switch mb-5">
                  {tabs.map(([value, label]) => (
                    <button key={value} onClick={() => setTab(value)} aria-pressed={tab === value}>{label}</button>
                  ))}
                </div>
                {/* key : chaque candidat a son propre formulaire */}
                <div key={selected.id}>
                  {tab === 'score' && <ScorePanel match={currentReport.match} />}
                  {tab === 'questions' && <QuestionsPanel candidateId={selected.id} />}
                  {tab === 'interview' && (
                    <InterviewPanel candidateId={selected.id} analysis={currentReport.analysis} jobTitle={job.title} onChanged={reloadInterviews} />
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {importing && <ImportDialog jobTitle={job.title} onImport={importFiles} onClose={() => setImporting(false)} />}
    </>
  )
}
