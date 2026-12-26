import { Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import PageTitle from '../components/PageTitle.jsx'
import ReportDialog from '../components/ReportDialog.jsx'
import ScoreBar from '../components/ScoreBar.jsx'
import ScoreDonut from '../components/ScoreDonut.jsx'
import TodoPanel from '../components/TodoPanel.jsx'
import UpcomingInterviews from '../components/UpcomingInterviews.jsx'

const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function Dashboard() {
  const [data, setData] = useState(null) // { stats, candidates, interviews }
  const [jobId, setJobId] = useState(null) // offre choisie dans les onglets
  const [opened, setOpened] = useState(null) // { id, jobTitle, start }
  const [version, setVersion] = useState(0) // +1 pour recharger les données
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/dashboard'), api.get('/candidates'), api.get('/video-interviews')])
      .then(([stats, candidates, interviews]) => setData({
        stats: stats.data,
        candidates: candidates.data,
        interviews: interviews.data,
      }))
      .catch((err) => setError(errorMessage(err)))
  }, [version])

  if (error) return <p role="alert" className="alert">{error}</p>
  if (!data) return <p className="text-muted">Chargement...</p>

  const { stats, candidates } = data
  const interviews = data.interviews.toSorted((a, b) => a.meetingDate.localeCompare(b.meetingDate))
  const pending = candidates.filter((candidate) => candidate.status !== 'COMPLETED')

  // Une ligne par offre qui a des candidats
  const jobs = [...new Map(candidates.map((c) => [c.jobOfferId, c.jobTitle]))]
  const currentId = jobs.some(([id]) => id === jobId) ? jobId : jobs[0]?.[0]
  const best = candidates
    .filter((candidate) => candidate.jobOfferId === currentId && candidate.score !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)

  const figures = [
    { value: stats.totalJobs, label: "offres d'emploi" },
    { value: stats.totalCandidates, label: 'CV importés' },
    { value: stats.analyzedCandidates, label: 'CV analysés' },
    { value: pending.length, label: 'CV en attente' },
  ]

  function closeReport() {
    setOpened(null)
    setVersion(version + 1) // un entretien a pu être créé ou annulé
  }

  return (
    <>
      <PageTitle title="Tableau de bord" text={today}>
        <Link to="/upload" className="btn-main"><Upload size={18} />Importer des CV</Link>
      </PageTitle>

      <dl className="mb-7 grid grid-cols-2 gap-y-5 md:grid-cols-4">
        {figures.map(({ value, label }, index) => (
          <div key={label} className={`flex flex-col-reverse ${index % 2 ? 'border-l border-line pl-6' : 'md:not-first:border-l md:not-first:border-line md:not-first:pl-6'}`}>
            <dt className="text-muted">{label}</dt>
            <dd className={`text-[2.6rem] leading-tight font-extrabold ${index === 3 && value > 0 ? 'text-rouge' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 gap-x-9 gap-y-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="section">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2>Meilleurs candidats</h2>
            {jobs.length > 0 && <Link to={`/candidates?offre=${currentId}`} className="btn-soft">Voir tous les candidats</Link>}
          </div>
          {jobs.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {jobs.map(([id, title]) => (
                <button key={id} onClick={() => setJobId(id)} aria-pressed={id === currentId} className="tab">
                  {title}<strong>{candidates.filter((c) => c.jobOfferId === id).length}</strong>
                </button>
              ))}
            </div>
          )}
          {best.length === 0 && (
            <p className="mt-3 text-muted">Aucun CV analysé ici. Importez des CV pour voir le classement.</p>
          )}
          <ol className="mt-3">
            {best.map((candidate, index) => (
              <li key={candidate.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-t border-line py-3 sm:grid-cols-[1.5rem_minmax(0,1fr)_13rem_auto]">
                <strong>{index + 1}</strong>
                <div className="min-w-0">
                  <strong className="block truncate">{candidate.fullName ?? candidate.cvFileName}</strong>
                  <span className="block truncate text-muted">{candidate.matchedSkills.join(', ') || 'Aucune compétence démontrée'}</span>
                </div>
                <div className="order-last col-span-2 col-start-2 flex items-center gap-3 sm:order-none sm:col-span-1 sm:col-start-auto">
                  <strong className={`w-12 text-3xl leading-none font-extrabold ${candidate.score >= 75 ? 'text-rouge' : ''}`}>{candidate.score}</strong>
                  <div className="flex-1"><ScoreBar score={candidate.score} /></div>
                </div>
                <button onClick={() => setOpened(candidate)} className="btn-soft">Rapport</button>
              </li>
            ))}
          </ol>
        </section>

        <TodoPanel
          hasJobs={stats.totalJobs > 0}
          pending={pending}
          interviews={interviews}
          onOpen={(item) => setOpened({ id: item.candidateId, jobTitle: item.jobTitle, start: 'video' })}
        />

        <UpcomingInterviews interviews={interviews} onRefreshed={(list) => setData({ ...data, interviews: list })} />

        <section className="section">
          <h2 className="mb-4">Répartition des scores</h2>
          <ScoreDonut distribution={stats.scoreDistribution} average={stats.averageScore} />
        </section>
      </div>

      {opened && <ReportDialog candidateId={opened.id} jobTitle={opened.jobTitle} start={opened.start} onClose={closeReport} />}
    </>
  )
}
