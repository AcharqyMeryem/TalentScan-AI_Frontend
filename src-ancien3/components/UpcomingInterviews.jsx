import { RefreshCw, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'
import { formatDate } from '../dates.js'
import InterviewStatus from './InterviewStatus.jsx'

export default function UpcomingInterviews() {
  const [interviews, setInterviews] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/video-interviews')
      .then((response) => setInterviews(response.data))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  // Relit les réponses des candidats dans Google Agenda
  async function refresh() {
    setBusy(true)
    setError('')
    try {
      setInterviews((await api.post('/video-interviews/sync')).data)
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
  }

  return (
    <section className="card mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Entretiens vidéo</h2>
        {interviews.length > 0 && (
          <button onClick={refresh} disabled={busy} className="btn-soft">
            <RefreshCw size={18} />{busy ? 'Actualisation...' : 'Actualiser les réponses'}
          </button>
        )}
      </div>
      {error && <p role="alert" className="alert mt-4">{error}</p>}
      {!error && interviews.length === 0 && (
        <p className="mt-3 text-muted">Aucun entretien prévu. Ouvrez le rapport d'un candidat pour en planifier un.</p>
      )}
      <ul className="mt-3">
        {interviews.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line py-3 first:border-0">
            <div className="min-w-0 flex-1 basis-60">
              <strong className="block font-semibold">{item.candidateName ?? item.candidateEmail}</strong>
              <span className="text-base text-muted">{item.jobTitle}</span>
            </div>
            <span className="basis-72 first-letter:uppercase">{formatDate(item.meetingDate)}</span>
            <InterviewStatus status={item.status} />
            <a href={item.meetingLink} target="_blank" rel="noreferrer" className="btn-main hover:bg-wine-dark"><Video size={18} />Rejoindre</a>
          </li>
        ))}
      </ul>
    </section>
  )
}
