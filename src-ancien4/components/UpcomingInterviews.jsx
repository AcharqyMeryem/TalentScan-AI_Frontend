import { RefreshCw, Video } from 'lucide-react'
import { useState } from 'react'
import api, { errorMessage } from '../api.js'
import { formatDay, formatTime } from '../dates.js'
import InterviewStatus from './InterviewStatus.jsx'

// Le tableau de bord charge les entretiens et les donne à ce composant
export default function UpcomingInterviews({ interviews, onRefreshed }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Relit les réponses des candidats dans Google Agenda
  async function refresh() {
    setBusy(true)
    setError('')
    try {
      onRefreshed((await api.post('/video-interviews/sync')).data)
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
  }

  return (
    <section className="section">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h2>Entretiens vidéo à venir</h2>
        {interviews.length > 0 && (
          <button onClick={refresh} disabled={busy} className="btn-soft">
            <RefreshCw size={18} />{busy ? 'Actualisation...' : 'Actualiser'}
          </button>
        )}
      </div>
      {error && <p role="alert" className="alert mt-3">{error}</p>}
      {interviews.length === 0 && (
        <p className="mt-2 text-muted">Aucun entretien prévu. Ouvrez le rapport d'un candidat pour en planifier un.</p>
      )}
      <ul className="mt-3">
        {interviews.map((item) => (
          <li key={item.id} className="grid items-center gap-x-4 gap-y-2 border-t border-line py-3 sm:grid-cols-[13rem_minmax(0,1fr)_9rem_auto]">
            <div>
              <strong className="block first-letter:uppercase">{formatDay(item.meetingDate)}</strong>
              <span className="text-muted">{formatTime(item.meetingDate)}, {item.durationMinutes} min</span>
            </div>
            <div className="min-w-0">
              <strong className="block truncate">{item.candidateName ?? item.candidateEmail}</strong>
              <span className="block truncate text-muted">{item.jobTitle}</span>
            </div>
            <InterviewStatus status={item.status} />
            <a href={item.meetingLink} target="_blank" rel="noreferrer" className="btn-soft justify-self-start"><Video size={18} />Rejoindre</a>
          </li>
        ))}
      </ul>
    </section>
  )
}
