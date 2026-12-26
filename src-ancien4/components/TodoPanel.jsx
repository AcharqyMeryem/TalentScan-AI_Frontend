import { CalendarX, FileClock, MailQuestionMark, Video } from 'lucide-react'
import { Link } from 'react-router'
import { formatTime, nearDay } from '../dates.js'

function Todo({ icon: Icon, title, text, children }) {
  return (
    <li className="flex items-start gap-4 border-t border-[#3a3a3a] py-4">
      <Icon size={22} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <strong className="block">{title}</strong>
        <span className="text-pale">{text}</span>
      </div>
      {children}
    </li>
  )
}

// Ce que le recruteur doit faire en premier. onOpen ouvre l'entretien d'un candidat.
export default function TodoPanel({ hasJobs, pending, interviews, onOpen }) {
  const nameOf = (item) => item.candidateName ?? item.candidateEmail
  const next = interviews.find((item) => item.status !== 'DECLINED')
  const waiting = interviews.filter((item) => item.status === 'PENDING' || item.status === 'RESCHEDULED')
  const declined = interviews.filter((item) => item.status === 'DECLINED')
  const pendingJobs = [...new Set(pending.map((candidate) => candidate.jobTitle))]
  const nothing = hasJobs && pending.length === 0 && interviews.length === 0

  return (
    <section className="panel">
      <h2 className="mb-4">À faire maintenant</h2>
      {nothing && <p className="border-t border-[#3a3a3a] pt-4 text-pale">Rien en attente. Importez des CV ou planifiez un entretien.</p>}
      <ul>
        {!hasJobs && (
          <Todo icon={FileClock} title="Créer une première offre" text="Les CV seront comparés à cette offre.">
            <Link to="/jobs" className="btn-main">Créer</Link>
          </Todo>
        )}
        {pending.length > 0 && (
          <Todo icon={FileClock} title={`${pending.length} CV à analyser`} text={pendingJobs.join(', ')}>
            <Link to={`/upload?offre=${pending[0].jobOfferId}`} className="btn-main">Analyser</Link>
          </Todo>
        )}
        {next && (
          <Todo icon={Video} title={`Entretien ${nearDay(next.meetingDate)} à ${formatTime(next.meetingDate)}`} text={nameOf(next)}>
            <button onClick={() => onOpen(next)} className="btn-night">Voir</button>
          </Todo>
        )}
        {declined.map((item) => (
          <Todo key={item.id} icon={CalendarX} title="Entretien refusé" text={`${nameOf(item)}, proposez une autre date`}>
            <button onClick={() => onOpen(item)} className="btn-night">Voir</button>
          </Todo>
        ))}
        {waiting.length > 0 && (
          <Todo
            icon={MailQuestionMark}
            title={waiting.length > 1 ? `${waiting.length} réponses attendues` : '1 réponse attendue'}
            text={waiting.map(nameOf).join(', ')}
          >
            <button onClick={() => onOpen(waiting[0])} className="btn-night">Voir</button>
          </Todo>
        )}
      </ul>
    </section>
  )
}
