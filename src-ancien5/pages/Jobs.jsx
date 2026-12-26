import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import JobForm from '../components/JobForm.jsx'
import PageTitle from '../components/PageTitle.jsx'

export default function Jobs() {
  const [jobs, setJobs] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [selectedId, setSelectedId] = useState(null) // null = nouvelle offre
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/candidates')])
      .then(([jobsResponse, candidatesResponse]) => {
        setJobs(jobsResponse.data)
        setCandidates(candidatesResponse.data)
        setSelectedId(jobsResponse.data[0]?.id ?? null)
      })
      .catch((err) => setError(errorMessage(err)))
  }, [])

  if (error) return <p role="alert" className="alert">{error}</p>
  if (!jobs) return <p className="text-muted">Chargement...</p>

  const selected = jobs.find((job) => job.id === selectedId)

  const countOf = (id) => candidates.filter((candidate) => candidate.jobOfferId === id).length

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
      setNotice('Offre créée. Elle apparaît maintenant dans le tableau de bord.')
    }
    setSelectedId(saved.id)
  }

  function handleDeleted(id) {
    setJobs(jobs.filter((job) => job.id !== id))
    setSelectedId(null)
    setNotice('Offre supprimée.')
  }

  return (
    <>
      <PageTitle title="Offres d'emploi" text="Choisissez une offre pour la modifier, ou créez-en une.">
        <button onClick={() => open(null)} className="btn-main"><Plus size={18} />Nouvelle offre</button>
      </PageTitle>

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section className="section">
          <h2 className="mb-4">{jobs.length > 1 ? `${jobs.length} offres` : jobs.length === 1 ? '1 offre' : 'Aucune offre'}</h2>
          {jobs.length === 0 && <p className="text-muted">Remplissez le formulaire pour créer la première.</p>}
          <ul className="flex flex-col gap-2.5">
            {jobs.map((job) => {
              const active = job.id === selectedId
              return (
                <li key={job.id}>
                  <button
                    onClick={() => open(job.id)}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-4 rounded-lg border-[1.5px] px-4 py-4 text-left ${active ? 'border-noir bg-noir text-white' : 'border-line hover:border-ink'}`}
                  >
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-lg">{job.title}</strong>
                      <span className={`block truncate ${active ? 'text-pale' : 'text-muted'}`}>{job.requiredSkills.join(', ')}</span>
                    </span>
                    <span className="text-center text-sm"><strong className="block text-2xl leading-none font-extrabold">{countOf(job.id)}</strong>CV</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="section">
          <div className="mb-5 flex min-h-11 flex-wrap items-center justify-between gap-3">
            <h2>{selected ? selected.title : 'Nouvelle offre'}</h2>
            {selected && countOf(selected.id) > 0 && (
              <Link to={`/candidates?offre=${selected.id}`} className="btn-soft">Voir les candidats</Link>
            )}
          </div>
          {notice && <p role="status" className="notice mb-5">{notice}</p>}

          {/* key : recrée le formulaire quand on change d'offre */}
          <JobForm key={selected?.id ?? 'new'} job={selected} onSaved={handleSaved} onDeleted={handleDeleted} />
        </section>
      </div>
    </>
  )
}
