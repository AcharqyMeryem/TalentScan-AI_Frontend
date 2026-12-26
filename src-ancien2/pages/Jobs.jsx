import { Plus } from 'lucide-react'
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

  if (error) return <p role="alert" className="alert">{error}</p>
  if (!jobs) return <p className="text-muted">Chargement...</p>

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

  const cardClass = (active) =>
    `w-full rounded-2xl border p-4 text-left sm:w-64 ${active ? 'border-wine bg-rose' : 'border-line bg-white hover:border-wine'}`

  return (
    <>
      <h1 className="text-center text-3xl font-bold">Offres d'emploi</h1>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={() => open(null)} aria-pressed={!selected} className={cardClass(!selected)}>
          <strong className="flex items-center gap-2 font-semibold text-wine"><Plus size={20} />Nouvelle offre</strong>
          <span className="text-base text-muted">Décrire un poste</span>
        </button>
        {jobs.map((job) => (
          <button key={job.id} onClick={() => open(job.id)} aria-pressed={job.id === selectedId} className={cardClass(job.id === selectedId)}>
            <strong className="block truncate font-semibold">{job.title}</strong>
            <span className="block truncate text-base text-muted">{job.requiredSkills.join(', ')}</span>
          </button>
        ))}
      </div>

      <section className="card mx-auto mt-6 max-w-3xl sm:p-8">
        <h2 className="mb-5 text-center text-2xl font-bold text-wine">{selected ? selected.title : 'Nouvelle offre'}</h2>
        {notice && <p role="status" className="mb-5 rounded-lg bg-leaf p-4">{notice}</p>}

        {/* key : recrée le formulaire quand on change d'offre */}
        <JobForm key={selected?.id ?? 'new'} job={selected} onSaved={handleSaved} onDeleted={handleDeleted} />
      </section>
    </>
  )
}
