import { RefreshCw, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import InterviewStatus from '../components/InterviewStatus.jsx'
import { formatDay, formatTime } from '../dates.js'

export default function Interviews() {
  const [interviews, setInterviews] = useState(null)
  const [candidates, setCandidates] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/video-interviews'), api.get('/candidates')])
      .then(([interviewsResponse, candidatesResponse]) => {
        setInterviews(interviewsResponse.data)
        setCandidates(candidatesResponse.data)
      })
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

  // Adresse du candidat : son offre, puis l'onglet Entretien
  function linkTo(interview) {
    const jobId = candidates.find((candidate) => candidate.id === interview.candidateId)?.jobOfferId
    return `/offres/${jobId}?candidat=${interview.candidateId}&onglet=entretien`
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Entretiens à venir</h1>
          <p className="text-muted">Les réponses viennent de Google Agenda.</p>
        </div>
        {interviews?.length > 0 && (
          <button onClick={refresh} disabled={busy} className="btn-main"><RefreshCw size={18} />{busy ? 'Actualisation...' : 'Actualiser les réponses'}</button>
        )}
      </div>

      {error && <p role="alert" className="alert mb-5">{error}</p>}
      {!interviews && !error && <p className="text-muted">Chargement...</p>}
      {interviews?.length === 0 && (
        <p className="glass p-6">Aucun entretien vidéo prévu. Ouvrez une offre, choisissez un candidat, puis l'onglet Entretien.</p>
      )}

      {interviews?.length > 0 && (
        <ul className="glass px-5 sm:px-7">
          {interviews.map((item) => (
            <li key={item.id} className="grid items-center gap-x-6 gap-y-3 border-line py-5 not-first:border-t lg:grid-cols-[14rem_minmax(0,1fr)_10rem_auto]">
              <div>
                <strong className="block text-lg first-letter:uppercase">{formatDay(item.meetingDate)}</strong>
                <span className="text-muted">{formatTime(item.meetingDate)}, {item.durationMinutes} minutes</span>
              </div>
              <div className="min-w-0">
                <strong className="block break-words">{item.candidateName ?? item.candidateEmail}</strong>
                <span className="text-muted">{item.jobTitle}</span>
                {item.candidateComment && <span className="block">Note : {item.candidateComment}</span>}
              </div>
              <InterviewStatus status={item.status} />
              <div className="flex flex-wrap gap-2">
                <Link to={linkTo(item)} className="btn-soft">Voir le candidat</Link>
                <a href={item.meetingLink} target="_blank" rel="noreferrer" className="btn-main"><Video size={18} />Rejoindre</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
