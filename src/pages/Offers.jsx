import { CalendarDays, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import OfferFolder from '../components/OfferFolder.jsx'
import { formatDay, formatTime } from '../dates.js'

export default function Offers() {
  const [data, setData] = useState(null) // { jobs, candidates, interviews }
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/candidates'), api.get('/video-interviews')])
      .then(([jobs, candidates, interviews]) => setData({ jobs: jobs.data, candidates: candidates.data, interviews: interviews.data }))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  if (error) return <p role="alert" className="alert">{error}</p>
  if (!data) return <p className="text-muted">Chargement...</p>

  const { jobs, candidates, interviews } = data
  const next = interviews.find((item) => item.status !== 'DECLINED') // déjà triés par date

  return (
    <>
      <h1>Vos offres</h1>
      <p className="text-muted">
        {jobs.length > 0 ? 'Ouvrez un dossier pour voir ses candidats.' : 'Créez une première offre : les CV seront comparés à ses critères.'}
      </p>

      {jobs.length === 0 && <Link to="/offres/nouvelle" className="btn-main mt-5">Créer une offre</Link>}

      <ul className="grid gap-x-8 gap-y-16 pt-20 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job, index) => (
          <li key={job.id}>
            <OfferFolder job={job} order={index} candidates={candidates.filter((candidate) => candidate.jobOfferId === job.id)} />
          </li>
        ))}
      </ul>

      {next && (
        <section className="glass mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4">
          <CalendarDays className="text-bleu" />
          <h2 className="text-base">Prochain entretien</h2>
          <p className="min-w-52 flex-1 first-letter:uppercase">
            {formatDay(next.meetingDate)} à {formatTime(next.meetingDate)}, {next.candidateName ?? next.candidateEmail}
          </p>
          <a href={next.meetingLink} target="_blank" rel="noreferrer" className="btn-main"><Video size={18} />Rejoindre Meet</a>
        </section>
      )}
    </>
  )
}
