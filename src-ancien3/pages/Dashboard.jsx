import { Briefcase, FileCheck, FileText, Hourglass } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import ReportDialog from '../components/ReportDialog.jsx'
import ScoreDonut from '../components/ScoreDonut.jsx'
import UpcomingInterviews from '../components/UpcomingInterviews.jsx'

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="card flex items-center gap-4">
      <span className="rounded-xl bg-rose p-3 text-wine"><Icon size={24} /></span>
      <div>
        <dt className="text-base text-muted">{label}</dt>
        <dd className="font-title text-3xl leading-tight font-bold">{value}</dd>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [opened, setOpened] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/dashboard'), api.get('/candidates')])
      .then(([statsResponse, candidatesResponse]) => {
        setStats(statsResponse.data)
        setCandidates(candidatesResponse.data)
      })
      .catch((err) => setError(errorMessage(err)))
  }, [])

  if (error) return <p role="alert" className="alert">{error}</p>
  if (!stats) return <p className="text-muted">Chargement...</p>

  const best = candidates
    .filter((candidate) => candidate.score !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
  const biggest = Math.max(1, ...stats.candidatesPerJob.map((job) => job.count))

  return (
    <>
      <h1 className="text-center text-3xl font-bold">Tableau de bord</h1>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Briefcase} label="Offres d'emploi" value={stats.totalJobs} />
        <Stat icon={FileText} label="CV importés" value={stats.totalCandidates} />
        <Stat icon={FileCheck} label="CV analysés" value={stats.analyzedCandidates} />
        <Stat icon={Hourglass} label="En attente" value={stats.totalCandidates - stats.analyzedCandidates} />
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.35fr_1fr]">
        <section className="card order-2 lg:order-1">
          <h2 className="text-xl font-semibold">Candidats par offre</h2>
          {stats.candidatesPerJob.length === 0 && (
            <p className="mt-4"><Link to="/jobs" className="font-semibold text-wine underline">Créez une première offre</Link></p>
          )}
          <ul className="mt-4 flex flex-col gap-4">
            {stats.candidatesPerJob.map((job, index) => (
              <li key={index}>
                <div className="flex justify-between gap-3"><span>{job.label}</span><strong className="font-semibold">{job.count}</strong></div>
                <div className="mt-1.5 h-2 rounded-full bg-rose">
                  <div className="h-2 rounded-full bg-wine" style={{ width: `${(job.count / biggest) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card order-1 lg:order-2">
          <h2 className="mb-4 text-center text-xl font-semibold">Répartition des scores</h2>
          <ScoreDonut distribution={stats.scoreDistribution} average={stats.averageScore} />
        </section>

        <section className="card order-3">
          <h2 className="text-xl font-semibold">Meilleurs scores</h2>
          {best.length === 0 && (
            <p className="mt-4"><Link to="/upload" className="font-semibold text-wine underline">Importez des CV</Link> pour les voir ici.</p>
          )}
          <ul className="mt-3 flex flex-col gap-1">
            {best.map((candidate) => (
              <li key={candidate.id}>
                <button onClick={() => setOpened(candidate)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-rose">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-rose font-title text-lg font-bold text-wine">{candidate.score}</span>
                  <span className="min-w-0">
                    <strong className="block truncate font-semibold">{candidate.fullName ?? candidate.cvFileName}</strong>
                    <span className="block truncate text-base text-muted">{candidate.jobTitle}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <UpcomingInterviews />

      {opened && <ReportDialog candidateId={opened.id} jobTitle={opened.jobTitle} onClose={() => setOpened(null)} />}
    </>
  )
}
